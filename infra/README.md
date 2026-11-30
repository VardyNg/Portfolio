# Infrastructure (AWS CDK)

Creates the AWS side of the site in `ap-east-1`:

- S3 bucket `vardy.dev` (static website) and `www.vardy.dev` (redirects to the apex)
- A GitHub OIDC login and the role `portfolio-github-deploy`. Only the `prod` branch of this repo can use it.

DNS is not managed here. Set it by hand in Cloudflare (see below).
Nothing in this folder is secret. The AWS account id is never committed.

## One-time setup (from your computer)

```
aws sso login --profile <profile>
export AWS_PROFILE=<profile>
export CDK_DEFAULT_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
cd infra
npm ci
npx cdk bootstrap aws://$CDK_DEFAULT_ACCOUNT/ap-east-1
npx cdk deploy
```

If the account already has a GitHub OIDC provider, reuse it:

```
npx cdk deploy -c githubOidcProviderArn=arn:aws:iam::<account>:oidc-provider/token.actions.githubusercontent.com
```

Then in GitHub (Settings, Secrets and variables, Actions, Variables) add:

- `AWS_ROLE_ARN`: the `DeployRoleArn` output
- `AWS_ACCOUNT_ID`: the account id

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
