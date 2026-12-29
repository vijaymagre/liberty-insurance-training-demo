# Detailed execution runbook — Senior AWS DevOps Engineer practice

## Phase 0 — Local prerequisites
Install Git, Docker Engine + Compose, Node.js 22, AWS CLI v2, Python 3.11+, Ansible, kubectl, Helm and Trivy. Confirm:
```bash
git --version
docker --version
docker compose version
node --version
npm --version
aws --version
python3 --version
ansible --version
kubectl version --client
helm version
trivy --version
```

## Phase 1 — Local full-stack app
```bash
cp .env.example .env
docker compose up --build -d
docker compose ps
curl -fsS http://localhost:4000/api/health
curl -I http://localhost:5173
```
Demo customer: `customer@demo.local` / `DemoCustomer@123`
Demo admin: `admin@demo.local` / `DemoAdmin@123`

Registration OTP is simulated and returned by the API in development mode. Do not expose this in production.

## Phase 2 — Build and scan images
```bash
docker build -t insurance-demo-backend:local ./backend
docker build -t insurance-demo-frontend:local ./frontend
trivy image --severity HIGH,CRITICAL insurance-demo-backend:local
trivy image --severity HIGH,CRITICAL insurance-demo-frontend:local
```

## Phase 3 — AWS identity and preflight
Use an IAM role / AWS IAM Identity Center where possible. Do not create root access keys.
```bash
export AWS_REGION=ap-south-1
aws sts get-caller-identity
bash scripts/aws-preflight.sh
```
Do not assume the old Healthcare cluster or old account ID exists. Check your current account and resources first.

## Phase 4 — Provision with CloudFormation
Review `infra/cloudformation/insurance-platform.yaml` and expected costs first. It creates a VPC, NAT Gateway, ALB, ECS Fargate tasks/services, ECR, RDS, KMS keys, Secrets Manager secrets, CloudWatch log group/alarms. NAT, ALB and RDS are billable even when traffic is low.
```bash
bash scripts/deploy-cloudformation.sh
```
Wait for stack `CREATE_COMPLETE`; record ECR URIs, ALB URL, private subnet IDs and app security group ID. ECS services start at desired count 0 so the application does not try to connect before the first RDS schema migration. The stack is configured as a learning baseline, not a production compliance-ready design.

## Phase 5 — Push containers to ECR
```bash
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=${AWS_REGION:-ap-south-1}
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com"
docker build -t insurance-demo-backend:latest ./backend
docker build -t insurance-demo-frontend:latest ./frontend
docker tag insurance-demo-backend:latest "$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/insurance-demo-backend:latest"
docker tag insurance-demo-frontend:latest "$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/insurance-demo-frontend:latest"
docker push "$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/insurance-demo-backend:latest"
docker push "$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/insurance-demo-frontend:latest"
```
Run the schema migration task (use the subnet IDs and app task security group from CloudFormation):
```bash
export PRIVATE_SUBNET_IDS='subnet-private-a,subnet-private-b'
export APP_SECURITY_GROUP_ID='sg-app-task'
bash scripts/run-ecs-db-migration.sh
```
Then start the ECS services:
```bash
aws ecs update-service --cluster insurance-demo-cluster --service backend --desired-count 1 --force-new-deployment --region "$REGION"
aws ecs update-service --cluster insurance-demo-cluster --service frontend --desired-count 1 --force-new-deployment --region "$REGION"
aws ecs wait services-stable --cluster insurance-demo-cluster --services backend frontend --region "$REGION"
```

## Phase 6 — Jenkins CI/CD
1. Configure Jenkins on a dedicated Ubuntu EC2 host (or use an ephemeral agent).
2. Attach an EC2 instance profile with narrowly scoped ECR push and ECS update permissions.
3. Install Pipeline, Git, Credentials Binding and AWS Credentials / Pipeline AWS plugin as appropriate.
4. Configure the `aws-credentials` credential only if not using an instance profile; prefer role credentials.
5. Configure `aws-account-id` as a Jenkins secret text credential if using the supplied Jenkinsfile.
6. Configure GitHub webhook and multibranch pipeline.
7. Run on feature branch; confirm build, tests, Trivy scan. Merge to main to trigger push and deploy.

## Phase 7 — GitHub Actions
1. Create a GitHub OIDC provider in IAM and a role trusted only by your repository and `main` branch.
2. Add repository variable/secret `AWS_GITHUB_ACTIONS_ROLE_ARN`.
3. Ensure role can push only the two ECR repos and update only the two ECS services / describe service state.
4. Enable branch protection and required CI checks.
5. Run `Deploy ECS Fargate` workflow manually first; then validate main-branch trigger.

## Phase 8 — Ansible
```bash
cp ansible/inventory.ini.example ansible/inventory.ini
# Edit host, SSH user and key path.
cd ansible
ansible -i inventory.ini jenkins -m ping
ansible-playbook -i inventory.ini playbook.yml
```
Do not commit the real inventory or private key.

## Phase 9 — CloudWatch, Prometheus and Grafana
```bash
docker compose -f docker-compose.yml -f monitoring/docker-compose.monitoring.yml up -d
```
Open Prometheus on `localhost:9090`, Grafana on `localhost:3000`. Change the demo Grafana password. In AWS, inspect `/ecs/insurance-demo` log group, ECS Container Insights, RDS logs, ALB alarms.

## Phase 10 — EKS alternative
Use only if an EKS cluster already exists and you have verified its account, region and cost. Create secrets securely, update ECR image references, then follow `infra/k8s/README.md`. Use Helm chart for deployment and add Argo CD as a separate GitOps exercise.

## Phase 11 — Production hardening checklist
- Use ACM certificate and HTTPS listener; redirect HTTP to HTTPS.
- Use Route 53 alias record for a domain you own.
- Use private endpoints/VPC endpoints where appropriate; review NAT cost and availability.
- RDS Multi-AZ, PITR, backup restore test, deletion protection.
- WAF, Shield options, TLS policy, security headers and rate limiting.
- Rotate secrets and use Secrets Manager rotation.
- Restrict task role and execution role policies.
- Use immutable image tags, ECR scan and signed image policy.
- Add automated unit/integration tests, migrations, audit logs and alarms.
- Validate data protection, legal requirements and security controls before any real insurance data.

## Rollback
For ECS, deploy a previous immutable image by registering a prior task definition revision and updating the service. For CloudFormation, review change sets and retain RDS snapshots. Never delete the stack until you have confirmed the database backup and resource ownership.
