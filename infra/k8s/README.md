# EKS / Kubernetes alternative deployment

This is an alternative runtime to ECS Fargate. Do not deploy both paths unless you intentionally want duplicate running infrastructure and costs.

## Prerequisites
- Existing EKS cluster and worker capacity (or Fargate profiles).
- AWS Load Balancer Controller installed.
- ECR image repositories and task/node IAM permissions.
- Kubernetes Secrets populated from AWS Secrets Manager using External Secrets Operator or CSI Secrets Store.
- `insurance-db-secret` must contain `DATABASE_URL`; `insurance-app-secret` must contain `JWT_SECRET`.

## Apply
```bash
kubectl apply -f infra/k8s/namespace.yaml
kubectl apply -f infra/k8s/backend.yaml
kubectl apply -f infra/k8s/frontend.yaml
kubectl apply -f infra/k8s/hpa.yaml
kubectl apply -f infra/k8s/ingress.yaml
kubectl -n insurance-demo get pods,svc,ingress,hpa
```

Replace `ACCOUNT_ID` in image references with your own account ID and set immutable release tags. Do not use `latest` for production.
