# My Portfolio Website
![Website Preview](./doc/preview.png)
> Screen Cap updated on 2024-04-29

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)![AWS](https://img.shields.io/badge/AWS-%23FF9900.svg?style=for-the-badge&logo=amazon-aws&logoColor=white)![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white)![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&logo=Cloudflare&logoColor=white)![SonarQube](https://img.shields.io/badge/SonarQube-black?style=for-the-badge&logo=sonarqube&logoColor=4E9BCD)

### What is this?
This is the source code of my Portfolio Website, available at [vardy.dev](https://vardy.dev).

It contains all my projects, certs, educations, work history ...etc

Made by ReactJS, hosted on AWS S3 bucket static hosting, use Cloudflare as DNS

The AWS infrastructure is in [infra/](/infra) (AWS CDK).

### What is included?
- ReactJS code for the website
- AWS CDK code for the S3 buckets, in `infra/`
- A GitHub Actions workflow that deploys the buckets and the site

### Start the project
Install NodeJS, run `npm install` to install dependencies, then `npm run start` to start it locally!

### Deployment
Every push to `prod` runs the [deploy workflow](/.github/workflows/prod-s3-deployment.yml). See [infra/README.md](/infra/README.md) for setup.