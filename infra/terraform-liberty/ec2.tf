# EC2 Security Group
resource "aws_security_group" "liberty_ec2_sg" {
  name        = "${var.project_name}-${var.environment}-ec2-sg"
  description = "Security group for Liberty Insurance EC2"
  vpc_id      = module.vpc.vpc_id

  # HTTP
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Grafana
  ingress {
    description = "Grafana - restricted"
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }

  # Backend API
  ingress {
    description = "Backend API - restricted"
    from_port   = 4000
    to_port     = 4000
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }

  # Frontend testing
  ingress {
    description = "Frontend testing - restricted"
    from_port   = 5173
    to_port     = 5173
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }

  # Jenkins
  ingress {
    description = "Jenkins - restricted"
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }

  # SonarQube
  ingress {
    description = "SonarQube - restricted"
    from_port   = 9000
    to_port     = 9000
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }

  # Prometheus
  ingress {
    description = "Prometheus - restricted"
    from_port   = 9090
    to_port     = 9090
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }
  ingress {
    description = "SSH from authorized IP only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ec2_ssh_allowed_cidr]
  }

  egress {
    description = "Allow outbound traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-ec2-sg"
  }
}

# EC2 IAM Role
resource "aws_iam_role" "liberty_ec2_role" {
  name = "${var.project_name}-${var.environment}-ec2-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "ec2.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })
}

# Allow AWS Systems Manager access
resource "aws_iam_role_policy_attachment" "liberty_ssm" {
  role       = aws_iam_role.liberty_ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# EC2 Instance Profile
resource "aws_iam_instance_profile" "liberty_ec2_profile" {
  name = "${var.project_name}-${var.environment}-ec2-profile"
  role = aws_iam_role.liberty_ec2_role.name
}

# EC2 Instance
resource "aws_instance" "liberty_devops" {
  ami                    = var.ec2_ami_id
  instance_type          = var.ec2_instance_type
  subnet_id              = module.vpc.public_subnets[0]
  vpc_security_group_ids = [aws_security_group.liberty_ec2_sg.id]

  associate_public_ip_address = true

  iam_instance_profile = aws_iam_instance_profile.liberty_ec2_profile.name

  key_name = aws_key_pair.liberty_ec2_key.key_name

  root_block_device {
    volume_size           = 20
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-devops-ec2"
  }
}

# EC2 Key Pair
resource "aws_key_pair" "liberty_ec2_key" {
  key_name   = "${var.project_name}-${var.environment}-key"
  public_key = file(pathexpand(var.ec2_public_key_path))
}
