import * as cdk from "aws-cdk-lib";
import { PortfolioStack } from "../lib/portfolio-stack";

const app = new cdk.App();

new PortfolioStack(app, "PortfolioStack", {
  // Account comes from the credentials in use. Nothing account-specific is committed.
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: "ap-east-1",
  },
  domainName: app.node.getContext("domainName"),
  // No `cdk bootstrap` needed: deploy straight with the GitHub Actions
  // credentials (role portfolio-deployer). This works because the stack has
  // no assets and the template is small.
  synthesizer: new cdk.LegacyStackSynthesizer(),
});
