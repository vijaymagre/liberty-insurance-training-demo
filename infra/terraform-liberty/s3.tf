# Get AWS Account ID
data "aws_caller_identity" "current" {}

# Private S3 Bucket
resource "aws_s3_bucket" "liberty_artifacts" {
  bucket = "${var.project_name}-${var.environment}-${data.aws_caller_identity.current.account_id}-artifacts"

  tags = {
    Name    = "${var.project_name}-artifacts"
    Purpose = "DevOps-Artifacts-Backup"
  }
}

# Enable Versioning
resource "aws_s3_bucket_versioning" "liberty_artifacts" {
  bucket = aws_s3_bucket.liberty_artifacts.id

  versioning_configuration {
    status = "Enabled"
  }
}

# Enable Encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "liberty_artifacts" {
  bucket = aws_s3_bucket.liberty_artifacts.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Block Public Access
resource "aws_s3_bucket_public_access_block" "liberty_artifacts" {
  bucket = aws_s3_bucket.liberty_artifacts.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
