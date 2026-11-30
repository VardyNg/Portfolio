import * as cdk from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export interface PortfolioStackProps extends cdk.StackProps {
  /** Apex domain, for example vardy.dev. The bucket is named after it. */
  domainName: string;
  /** GitHub repo allowed to deploy, as owner/name. */
  githubRepo: string;
  /** Only this branch can assume the deploy role. */
  deployBranch: string;
}

export class PortfolioStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: PortfolioStackProps) {
    super(scope, id, props);

    // Site bucket. The bucket name must equal the host name because
    // Cloudflare sends the Host header to the S3 website endpoint.
    const site = new s3.Bucket(this, "SiteBucket", {
      bucketName: props.domainName,
      websiteIndexDocument: "index.html",
      websiteErrorDocument: "index.html",
      publicReadAccess: true,
      blockPublicAccess: new s3.BlockPublicAccess({
        blockPublicAcls: true,
        ignorePublicAcls: true,
        blockPublicPolicy: false,
        restrictPublicBuckets: false,
      }),
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // www sends visitors to the apex.
    const www = new s3.Bucket(this, "WwwBucket", {
      bucketName: `www.${props.domainName}`,
      websiteRedirect: {
        hostName: props.domainName,
        protocol: s3.RedirectProtocol.HTTPS,
      },
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // GitHub Actions login (OIDC). If the account already has this provider,
    // pass -c githubOidcProviderArn=<arn> to reuse it instead of creating one.
    const existingArn = this.node.tryGetContext("githubOidcProviderArn") as
      | string
      | undefined;
    const provider = existingArn
      ? iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(
          this,
          "GithubOidc",
          existingArn,
        )
      : new iam.OpenIdConnectProvider(this, "GithubOidc", {
          url: "https://token.actions.githubusercontent.com",
          clientIds: ["sts.amazonaws.com"],
        });

    const deployRole = new iam.Role(this, "GithubDeployRole", {
      roleName: "portfolio-github-deploy",
      maxSessionDuration: cdk.Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(provider.openIdConnectProviderArn, {
        StringEquals: {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": `repo:${props.githubRepo}:ref:refs/heads/${props.deployBranch}`,
        },
      }),
    });

    // Upload the built site.
    site.grantReadWrite(deployRole);

    // Run `cdk deploy` through the CDK bootstrap roles.
    deployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["sts:AssumeRole"],
        resources: [`arn:aws:iam::${this.account}:role/cdk-*`],
      }),
    );

    new cdk.CfnOutput(this, "SiteWebsiteEndpoint", {
      description: "Cloudflare CNAME target for the apex (@)",
      value: site.bucketWebsiteDomainName,
    });
    new cdk.CfnOutput(this, "WwwWebsiteEndpoint", {
      description: "Cloudflare CNAME target for www",
      value: www.bucketWebsiteDomainName,
    });
    new cdk.CfnOutput(this, "DeployRoleArn", {
      description: "Set as the repo variable AWS_ROLE_ARN",
      value: deployRole.roleArn,
    });
  }
}
