# Liberty Insurance Training Demo

A clearly labelled educational insurance portal inspired by the page structure and navy / cream / orange palette in the supplied screenshots. This is **not** an official Liberty General Insurance product and must not be used to collect real customer credentials or personal information.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Local: Docker Compose
- Cloud target: AWS EKS, ECR, RDS PostgreSQL, ALB, CloudWatch
- Delivery: GitHub Actions + Jenkins, Helm, Kubernetes
- Security/observability: Trivy, SonarQube-ready config, Prometheus metrics

## Demo credentials
- Admin: `admin@demo.local` / `DemoAdmin@123`
- Customer: `customer@demo.local` / `DemoCustomer@123`

Use only these seeded demo accounts. Do not enter real passwords, OTPs, PAN, Aadhaar, policy numbers, or financial information.

## Run locally
```bash
cp .env.example .env
docker compose up --build
```
Open:
- Frontend: http://localhost:5173
- API health: http://localhost:4000/api/health
- Prometheus metrics: http://localhost:4000/metrics

## Repository structure
```text
frontend/                 React application
backend/                  Express API, schema and seed
infra/k8s/                Kubernetes manifests
infra/helm/               Helm chart
monitoring/               Prometheus config and Grafana dashboard
.github/workflows/        GitHub Actions pipeline
Jenkinsfile               Jenkins pipeline
docker-compose.yml        Local stack
```

## Existing AWS environment integration
The user's recent environment notes indicate:
- Region: `ap-south-1`
- EKS cluster: `healthcare-dev`
- ECR account/repository currently used by the separate healthcare app: `937934926018.dkr.ecr.ap-south-1.amazonaws.com/healthcare-app`
- Jenkins EC2 public IP previously reported: `13.206.141.232`

This project deliberately does **not** reuse the Healthcare ECR repository or database. Create a dedicated ECR repository named `liberty-insurance-demo`, a dedicated RDS PostgreSQL database, and a namespace named `insurance-demo`. Confirm the cluster and Jenkins are still available before deploying; prior status may have changed.

### EKS namespace and context
```bash
aws eks update-kubeconfig --region ap-south-1 --name healthcare-dev
kubectl get nodes
kubectl create namespace insurance-demo
kubectl config set-context --current --namespace=insurance-demo
```

### ECR
```bash
aws ecr create-repository --repository-name liberty-insurance-demo --region ap-south-1
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 937934926018.dkr.ecr.ap-south-1.amazonaws.com
```

Build/push backend and frontend separately using the image names in Helm values. Replace the account ID and image tags if your AWS account differs.

### Deploy with Helm
```bash
helm upgrade --install insurance-demo infra/helm/insurance-demo \
  --namespace insurance-demo --create-namespace \
  --set backend.image.repository=937934926018.dkr.ecr.ap-south-1.amazonaws.com/liberty-insurance-demo-backend \
  --set frontend.image.repository=937934926018.dkr.ecr.ap-south-1.amazonaws.com/liberty-insurance-demo-frontend \
  --set backend.image.tag=latest --set frontend.image.tag=latest
```
The chart uses a ClusterIP frontend service by default. Configure AWS Load Balancer Controller and an ALB Ingress in your environment before exposing it publicly. Do not expose the demo login to the public internet.

## Production hardening before any real deployment
- Replace demo credentials and JWT secret; use AWS Secrets Manager / External Secrets.
- Use private RDS subnets, TLS, backups, encryption and least-privilege IAM.
- Add rate limiting, audit logging, CSRF protection if cookie auth is introduced, email/SMS provider integration, input validation and security review.
- Add real OTP only with a verified provider and consent.
- Keep this demo clearly labelled; do not impersonate the insurer or process real insurance claims.


## Senior AWS DevOps Engineer JD-aligned track

This v2 learning pack maps the supplied 5+ years Senior AWS DevOps Engineer JD to practical source code:
- CloudFormation provisions VPC, multi-AZ subnets, route tables, IGW, NAT, ALB, ECS Fargate, ECR, RDS PostgreSQL, IAM roles, KMS, Secrets Manager and CloudWatch alarms.
- Jenkinsfile and GitHub Actions implement build, scan, ECR push and ECS deployment.
- Ansible provisions an Ubuntu Jenkins build host with Docker, AWS CLI, kubectl, Helm and Trivy.
- Python/boto3 and Bash scripts cover IAM inventory, AWS preflight, cost inventory and database backup.
- EKS/Kubernetes/Helm remain as an alternative container deployment path.
- Prometheus/Grafana local monitoring and CloudWatch AWS monitoring are included.

Read `docs/JD-TECHNOLOGY-MAP.md` and `docs/DETAILED-RUNBOOK.md` before creating AWS resources. The CloudFormation stack creates billable resources including NAT Gateway, ALB, ECS and RDS. Do not deploy until you have reviewed cost and cleanup steps.


## Expanded customer portal pages (v4)

Added page workflows based on the supplied screenshots and the public Contact Us reference:
- Contact Us: office reference information, phone/email reference, Write to Us form, callback request form and searchable sample branch directory.
- Login / Register / Forgot Password / Forgot Username.
- Motor, Health and Commercial product catalogues.
- Claim Assistance, authenticated claim submission and claim tracking.
- Media Centre tabs: Company Profile, CEO Profile, Press Release, Press Coverage, Media Contact and Media Kit.
- Customer Feedback, FAQs and Download Forms.
- Customer dashboard with sample policy and claim records.

### Contact page source reference
The public reference page is https://www.libertyinsurance.in/contact-us.html. Public contact information shown in this training project should be rechecked against the official site before use. This repository is an unofficial educational implementation and is not affiliated with or endorsed by Liberty General Insurance. The sample branch directory and all submitted requests are training data only.

### Run locally
```bash
cp .env.example .env
docker compose up --build -d
docker compose ps
```
Open http://localhost:5173. API health: http://localhost:4000/api/health.

Demo customer: `customer@demo.local` / `DemoCustomer@123`
Demo admin: `admin@demo.local` / `DemoAdmin@123`

New APIs:
- `GET /api/branches?city=Mumbai&q=400013`
- `GET /api/faqs`
- `POST /api/callback`
- `POST /api/feedback`
- `GET /api/claims/track/:claimId` (Bearer token required)

### Database migration note
`backend/db/init.sql` is mounted by Docker Compose only when the PostgreSQL data volume is first initialized. For an existing local volume, apply the new tables with:
```bash
docker compose exec -T db psql -U insurance -d insurance_demo < backend/db/init.sql
```
For RDS, use the controlled ECS migration task documented in `docs/DETAILED-RUNBOOK.md`; do not paste production credentials into source control.
