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
  githubRepo: app.node.getContext("githubRepo"),
  deployBranch: app.node.getContext("deployBranch"),
});
