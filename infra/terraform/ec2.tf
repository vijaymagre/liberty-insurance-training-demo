data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

resource "aws_key_pair" "healthcare_ec2" {
  key_name   = "${var.project_name}-${var.environment}-ec2-key"
  public_key = file(pathexpand(var.ec2_public_key_path))
}

resource "aws_security_group" "healthcare_ec2" {
  name        = "${var.project_name}-${var.environment}-ec2-sg"
  description = "Healthcare EC2 SSH access"
  vpc_id      = module.vpc.vpc_id

  # SSH access - Anywhere
  ingress {
    description = "SSH access from anywhere"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Jenkins UI - Anywhere
  ingress {
    description = "Jenkins UI access from anywhere"
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Outbound access
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-ec2-sg"
  }
}

resource "aws_instance" "healthcare_devops" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.ec2_instance_type
  subnet_id                   = module.vpc.public_subnets[0]
  associate_public_ip_address = true

  key_name               = aws_key_pair.healthcare_ec2.key_name
  vpc_security_group_ids = [aws_security_group.healthcare_ec2.id]

  root_block_device {
    volume_type           = "gp3"
    volume_size           = 20
    encrypted             = true
    delete_on_termination = true
  }

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required"
  }

  user_data = <<-USERDATA
    #!/bin/bash
    set -eux
    apt-get update
    DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io awscli curl unzip git jq
    systemctl enable --now docker
    usermod -aG docker ubuntu

    KUBECTL_VERSION=$(curl -fsSL https://dl.k8s.io/release/stable.txt)
    curl -fsSL -o /usr/local/bin/kubectl \
      "https://dl.k8s.io/release/$${KUBECTL_VERSION}/bin/linux/amd64/kubectl"
    chmod +x /usr/local/bin/kubectl
  USERDATA

  tags = {
    Name        = "${var.project_name}-${var.environment}-devops-ec2"
    Project     = var.project_name
    Environment = var.environment
    Role        = "DevOps-Management"
  }
}
