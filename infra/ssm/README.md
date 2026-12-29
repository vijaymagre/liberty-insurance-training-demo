# Systems Manager Parameter Store

Use Parameter Store for non-secret configuration and Secrets Manager for credentials/rotatable secrets.
Example:
```bash
aws ssm put-parameter --name /insurance-demo/app/LOG_LEVEL --type String --value info --overwrite --region ap-south-1
aws ssm get-parameter --name /insurance-demo/app/LOG_LEVEL --with-decryption --region ap-south-1
```
For secret values, use Secrets Manager; do not store passwords or JWT signing keys as plaintext SSM String parameters.
