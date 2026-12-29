# Senior AWS DevOps Engineer — JD Technology Map

| JD requirement | Project implementation / practice |
|---|---|
| AWS EC2 | Ansible-managed Jenkins host; use an EC2 instance profile |
| S3 | Add remote Terraform state / CloudFormation artifact bucket; enable versioning and encryption |
| IAM | ECS task execution/task roles, GitHub OIDC role, Jenkins instance profile, least privilege |
| VPC | CloudFormation VPC, public/private subnets, IGW, NAT, route tables |
| RDS | Private PostgreSQL RDS, encrypted storage, backups, SG restricted to app |
| ELB / ALB | Application Load Balancer routes user traffic to frontend ECS tasks |
| NLB | Optional internal NLB reference template |
| Route 53 | Configure DNS alias to ALB after owning a domain |
| Jenkins | Jenkinsfile build, test, Trivy scan, ECR push and ECS deploy |
| GitHub Actions | CI build/scan workflow and OIDC-based ECS deploy workflow |
| CloudFormation | Main AWS platform stack provisions the infrastructure |
| Terraform | Existing Terraform learning can be compared against CloudFormation; this JD project prioritizes CloudFormation |
| Docker | Multi-stage frontend and backend container images |
| Kubernetes / EKS | Alternative Kubernetes deployment with Deployment, Service, Ingress, HPA |
| ECS / Fargate | Primary AWS container runtime in CloudFormation stack |
| ECR | Separate backend/frontend repositories with scan-on-push and lifecycle |
| Python | IAM inventory helper using boto3 |
| Bash / Shell | preflight, deployment, backup and cost inventory scripts |
| Ansible | Ubuntu Jenkins build host configuration |
| CloudWatch | ECS logs, Container Insights, ALB alarms, RDS logs and dashboard starter |
| Prometheus / Grafana | Local monitoring stack and API metrics scrape |
| Security Groups | ALB → frontend tasks → backend tasks → RDS; distinct security groups |
| KMS | Customer-managed key for RDS, ECR, logs and secrets |
| Secrets Manager | Generated RDS password and JWT secret injected into ECS |
| SSM Parameter Store | Non-secret application configuration examples |
| Linux | Ubuntu EC2 automation, Docker and operations |
| SSL/TLS | Add ACM certificate and HTTPS listener before production use |

## Architecture flow

Developer → GitHub → GitHub Actions / Jenkins → npm build + validation → Docker build → Trivy scan → ECR → ECS Fargate services → ALB → Browser.

Backend tasks connect privately to RDS PostgreSQL. Secrets are injected from Secrets Manager. CloudWatch collects logs/metrics; Prometheus/Grafana is provided for local practice. EKS/Helm is an alternative deployment path.

## Important architecture decision

The primary AWS deployment in this repository is ECS Fargate because the JD explicitly asks for ECS, Fargate and ECR. EKS/Kubernetes manifests are retained as a separate hands-on track. Avoid deploying both tracks simultaneously in a small learning AWS account because each adds cost and operational complexity.
