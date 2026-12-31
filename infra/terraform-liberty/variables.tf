variable "aws_region" {
  description = "AWS region for Liberty Insurance"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "liberty-insurance"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "dev"
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.20.0.0/16"
}

variable "availability_zones" {
  description = "Availability zones"
  type        = list(string)
  default     = ["ap-south-1a", "ap-south-1b"]
}

variable "public_subnets" {
  description = "Public subnet CIDRs"
  type        = list(string)
  default     = ["10.20.101.0/24", "10.20.102.0/24"]
}

variable "private_subnets" {
  description = "Private subnet CIDRs"
  type        = list(string)
  default     = ["10.20.1.0/24", "10.20.2.0/24"]
}

variable "ec2_ami_id" {
  description = "Ubuntu 24.04 AMI ID"
  type        = string
}

variable "ec2_instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.small"
}

variable "ec2_ssh_allowed_cidr" {
  description = "Your public IP allowed for SSH"
  type        = string
  default     = "152.56.0.103/32"
}

variable "ec2_public_key_path" {
  description = "SSH public key path"
  type        = string
  default     = "~/.ssh/id_ed25519.pub"
}
variable "db_password" {
  description = "Password for Liberty PostgreSQL database"
  type        = string
  sensitive   = true
}
