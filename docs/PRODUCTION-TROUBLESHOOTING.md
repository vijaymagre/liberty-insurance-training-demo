# Production troubleshooting scenarios

## ECS task keeps restarting
1. `aws ecs describe-services --cluster insurance-demo-cluster --services backend frontend`
2. `aws ecs list-tasks --cluster insurance-demo-cluster --service-name backend`
3. `aws ecs describe-tasks --cluster insurance-demo-cluster --tasks <task-arn>`
4. Check `/ecs/insurance-demo` CloudWatch logs.
5. Verify image tag, container health check, task execution role, secret access, subnet routes and security groups.

## ALB target unhealthy
- Confirm frontend container listens on port 80.
- Confirm target group target type is `ip`.
- Confirm health check path `/healthz` returns HTTP 200.
- Confirm ALB SG can reach task SG on port 80.
- Review target health reason codes.

## Backend cannot connect to RDS
- Verify RDS is private and endpoint/port is correct.
- Verify RDS SG allows TCP 5432 from backend task SG only.
- Verify Secrets Manager password matches the RDS master password.
- Verify task execution role can read the secret and decrypt KMS key.
- Check DB initialization/migration strategy. The starter currently creates schema through the PostgreSQL init script only in local Compose; apply schema to RDS with a controlled migration job before first ECS deployment.

## ECR image pull fails
- Check repository and image tag.
- Check ECS task execution role and ECR permissions.
- Check private subnet NAT or ECR VPC endpoints.
- Check KMS permissions if repository encryption uses a customer-managed key.

## GitHub Actions cannot assume role
- Confirm OIDC provider `token.actions.githubusercontent.com`.
- Confirm `aud` is `sts.amazonaws.com`.
- Restrict `sub` to `repo:ORG/REPO:ref:refs/heads/main`.
- Confirm workflow has `id-token: write`.

## Jenkins cannot push
- Prefer EC2 instance profile.
- Check `ecr:GetAuthorizationToken`, `ecr:BatchCheckLayerAvailability`, `ecr:PutImage`, upload layer actions.
- Check region and account ID match ECR URI.

## Kubernetes pod CrashLoopBackOff
- `kubectl -n insurance-demo describe pod <pod>`
- `kubectl -n insurance-demo logs <pod> --previous`
- Check secret names/keys, DB URL, image pull role, readiness probes and resource limits.
