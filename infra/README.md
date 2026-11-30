# Infrastructure (AWS CDK)

Creates the AWS side of the site in `ap-east-1`:

- S3 bucket `vardy.dev` (static website)
- S3 bucket `www.vardy.dev` (redirects to the apex)

Everything runs on GitHub Actions (`.github/workflows/prod-s3-deployment.yml`):

| Event | What runs |
|---|---|
| Pull request touching `infra/` | `cdk synth` (no AWS access) |
| Push to `prod`, or run by hand | `cdk deploy`, then build the site and `aws s3 sync` to `vardy.dev` |

No `cdk bootstrap` is needed. The stack uses `LegacyStackSynthesizer`, so
`cdk deploy` uses the GitHub Actions credentials directly. This only works while
the stack has no assets (no Lambda code, no `BucketDeployment`, no
`autoDeleteObjects`) and the template stays under 50 KB.

Not managed here:

- DNS: set by hand in Cloudflare (see below).
- GitHub login: the OIDC provider and the IAM role `portfolio-deployer` are made by hand.

Nothing in this folder is secret. The AWS account id is never committed.

## GitHub secrets

| Secret | Value |
|---|---|
| `AWS_ROLE_ARN` | ARN of `portfolio-deployer` |
| `AWS_ACCOUNT_ID` | the AWS account id |

## Role `portfolio-deployer`

Trust policy `sub`: `repo:VardyNg/Portfolio:ref:refs/heads/prod`
(audience `sts.amazonaws.com`, provider `token.actions.githubusercontent.com`).

Permissions policy (replace `<ACCOUNT_ID>`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "CloudFormationStack",
      "Effect": "Allow",
      "Action": "cloudformation:*",
      "Resource": "arn:aws:cloudformation:ap-east-1:<ACCOUNT_ID>:stack/PortfolioStack/*"
    },
    {
      "Sid": "CloudFormationRead",
      "Effect": "Allow",
      "Action": [
        "cloudformation:DescribeStacks",
        "cloudformation:GetTemplate",
        "cloudformation:ValidateTemplate"
      ],
      "Resource": "*"
    },
    {
      "Sid": "SiteBuckets",
      "Effect": "Allow",
      "Action": [
        "s3:CreateBucket",
        "s3:GetBucket*",
        "s3:ListBucket",
        "s3:PutBucketPolicy",
        "s3:DeleteBucketPolicy",
        "s3:PutBucketWebsite",
        "s3:DeleteBucketWebsite",
        "s3:PutBucketPublicAccessBlock",
        "s3:PutBucketTagging",
        "s3:PutBucketOwnershipControls",
        "s3:PutEncryptionConfiguration"
      ],
      "Resource": [
        "arn:aws:s3:::vardy.dev",
        "arn:aws:s3:::www.vardy.dev"
      ]
    },
    {
      "Sid": "SiteObjects",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::vardy.dev/*"
    }
  ]
}
```

The role cannot delete the buckets. If you remove a bucket from this stack,
CloudFormation keeps it (`RemovalPolicy.RETAIN`).

## Cloudflare (by hand)

Add the zone `vardy.dev`, then two CNAME records, proxied:

| Name | Target |
|---|---|
| `@` | the `SiteWebsiteEndpoint` output |
| `www` | the `WwwWebsiteEndpoint` output |

Both outputs are printed in the `infra` job log. Set SSL/TLS mode to **Flexible**.
The S3 website endpoint speaks only http.

## Local commands (optional)

```
npm run synth   # build the template
```
