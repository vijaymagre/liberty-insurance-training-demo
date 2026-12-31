# ECR access policy for Jenkins EC2
resource "aws_iam_policy" "liberty_ecr_access" {
  name        = "${var.project_name}-${var.environment}-ecr-access"
  description = "Allow EC2 to push and pull Liberty Docker images"

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Effect = "Allow"

        Action = [
          "ecr:GetAuthorizationToken"
        ]

        Resource = "*"
      },
      {
        Effect = "Allow"

        Action = [
          "ecr:BatchCheckLayerAvailability",
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:PutImage",
          "ecr:InitiateLayerUpload",
          "ecr:UploadLayerPart",
          "ecr:CompleteLayerUpload"
        ]

        Resource = [
          aws_ecr_repository.backend.arn,
          aws_ecr_repository.frontend.arn
        ]
      }
    ]
  })
}

# Attach ECR policy to EC2 IAM Role
resource "aws_iam_role_policy_attachment" "liberty_ecr_access" {
  role       = aws_iam_role.liberty_ec2_role.name
  policy_arn = aws_iam_policy.liberty_ecr_access.arn
}
