resource "aws_db_subnet_group" "liberty_db_subnet_group" {
  name = "${var.project_name}-${var.environment}-db-subnet-group"

  subnet_ids = module.vpc.private_subnets

  tags = {
    Name = "${var.project_name}-db-subnet-group"
  }
}

resource "aws_security_group" "liberty_rds_sg" {
  name        = "${var.project_name}-${var.environment}-rds-sg"
  description = "Allow PostgreSQL access from Liberty EC2"
  vpc_id      = module.vpc.vpc_id

  ingress {
    description     = "PostgreSQL access from Liberty EC2"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.liberty_ec2_sg.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-rds-sg"
  }
}

resource "aws_db_instance" "liberty_postgres" {
  identifier = "${var.project_name}-${var.environment}-postgres"

  engine         = "postgres"
  engine_version = "16"
  instance_class = "db.t3.micro"

  allocated_storage     = 20
  max_allocated_storage = 50
  storage_type          = "gp3"
  storage_encrypted     = true

  db_name  = "libertydb"
  username = "libertyadmin"
  password = var.db_password

  port                   = 5432
  db_subnet_group_name   = aws_db_subnet_group.liberty_db_subnet_group.name
  vpc_security_group_ids = [aws_security_group.liberty_rds_sg.id]

  publicly_accessible = false
  multi_az            = false

  backup_retention_period = 7
  skip_final_snapshot     = true
  deletion_protection     = false

  tags = {
    Name = "${var.project_name}-${var.environment}-postgres"
  }
}
