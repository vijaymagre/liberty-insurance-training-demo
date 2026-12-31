variable "aws_region" {
  default = "ap-south-1"
}

variable "project_name" {
  default = "healthcare"
}

variable "environment" {
  default = "dev"
}

variable "eks_public_access_cidrs" {
  type = list(string)
}


variable "ec2_instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.small"
}

variable "ec2_public_key_path" {
  description = "Local SSH public key path"
  type        = string
  default     = "~/.ssh/healthcare-ec2.pub"
}

variable "ec2_ssh_allowed_cidr" {
  description = "Public IP allowed to SSH into EC2"
  type        = string
}
