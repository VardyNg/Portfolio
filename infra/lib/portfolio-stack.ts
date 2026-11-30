import * as cdk from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export interface PortfolioStackProps extends cdk.StackProps {
  /** Apex domain, for example vardy.dev. The bucket is named after it. */
  domainName: string;
}

// The GitHub OIDC provider and the IAM role `portfolio-deployer` are made by
// hand in the AWS account, not here. See infra/README.md.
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

    new cdk.CfnOutput(this, "SiteWebsiteEndpoint", {
      description: "Cloudflare CNAME target for the apex (@)",
      value: site.bucketWebsiteDomainName,
    });
    new cdk.CfnOutput(this, "WwwWebsiteEndpoint", {
      description: "Cloudflare CNAME target for www",
      value: www.bucketWebsiteDomainName,
    });
  }
}
