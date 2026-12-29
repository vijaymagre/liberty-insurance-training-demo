# ECS Fargate deployment

The CloudFormation stack `infra/cloudformation/insurance-platform.yaml` creates the ECS cluster, ECR repos, task definitions, services, Cloud Map backend discovery, ALB and RDS.

## Build and push images after stack creation
```bash
AWS_REGION=ap-south-1
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
docker build -t insurance-demo-backend:latest ./backend
docker build -t insurance-demo-frontend:latest ./frontend
docker tag insurance-demo-backend:latest "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/insurance-demo-backend:latest"
docker tag insurance-demo-frontend:latest "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/insurance-demo-frontend:latest"
docker push "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/insurance-demo-backend:latest"
docker push "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/insurance-demo-frontend:latest"
aws ecs update-service --cluster insurance-demo-cluster --service backend --force-new-deployment --region "$AWS_REGION"
aws ecs update-service --cluster insurance-demo-cluster --service frontend --force-new-deployment --region "$AWS_REGION"
```

The backend uses the RDS endpoint and database password injected from Secrets Manager. The frontend Nginx config uses internal DNS `backend:4000`; Cloud Map publishes the backend service under `insurance-demo.local`. Confirm Cloud Map DNS resolution from tasks before troubleshooting the proxy.


## First deployment order
The CloudFormation stack creates the ECS services with desired count 0. Push both images, run the one-off schema migration with `scripts/run-ecs-db-migration.sh`, then set desired count to 1 for both services. This prevents the backend from failing before the RDS schema exists.
