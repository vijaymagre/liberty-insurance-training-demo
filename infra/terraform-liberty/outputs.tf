output "vpc_id" {
  description = "Liberty Insurance VPC ID"
  value       = module.vpc.vpc_id
}

output "vpc_cidr" {
  description = "VPC CIDR block"
  value       = module.vpc.vpc_cidr_block
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.vpc.public_subnets
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.vpc.private_subnets
}

output "internet_gateway_id" {
  description = "Internet Gateway ID"
  value       = module.vpc.igw_id
}

# Backend ECR Repository URL
output "backend_ecr_url" {
  description = "Backend Docker image repository URL"
  value       = aws_ecr_repository.backend.repository_url
}

# Frontend ECR Repository URL
output "frontend_ecr_url" {
  description = "Frontend Docker image repository URL"
  value       = aws_ecr_repository.frontend.repository_url
}

# Backend ECR Repository ARN
output "backend_ecr_arn" {
  value = aws_ecr_repository.backend.arn
}

# Frontend ECR Repository ARN
output "frontend_ecr_arn" {
  value = aws_ecr_repository.frontend.arn
}
