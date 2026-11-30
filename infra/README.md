# Infrastructure (AWS CDK)

Creates the AWS side of the site in `ap-east-1`:

- S3 bucket `vardy.dev` (static website)
- S3 bucket `www.vardy.dev` (redirects to the apex)

Not managed here:

- DNS: set by hand in Cloudflare (see below).
- GitHub login: the OIDC provider and the IAM role `portfolio-deployer` are made by hand in the AWS account.

Nothing in this folder is secret. The AWS account id is never committed.

## GitHub secrets

| Secret | Value |
|---|---|
| `AWS_ROLE_ARN` | ARN of `portfolio-deployer` |
| `AWS_ACCOUNT_ID` | the AWS account id |

`portfolio-deployer` must trust `repo:VardyNg/Portfolio:ref:refs/heads/prod` through
`token.actions.githubusercontent.com`. It needs `sts:AssumeRole` on
`arn:aws:iam::<account>:role/cdk-*` (to run `cdk deploy`) and write access to the
`vardy.dev` bucket (to upload the site).

## One-time setup (from your computer)

```
aws sso login --profile <profile>
export AWS_PROFILE=<profile>
export CDK_DEFAULT_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
cd infra
npm ci
npx cdk bootstrap aws://$CDK_DEFAULT_ACCOUNT/ap-east-1
```

After that, every push to `prod` deploys the stack and the site.

## Cloudflare (by hand)

Add the zone `vardy.dev`, then two CNAME records, proxied:

| Name | Target |
|---|---|
| `@` | the `SiteWebsiteEndpoint` output |
| `www` | the `WwwWebsiteEndpoint` output |

Set SSL/TLS mode to **Flexible**. The S3 website endpoint speaks only http.

## Local commands

```
npm run synth   # build the template
npm run diff    # compare with AWS
npm run deploy  # deploy
```
