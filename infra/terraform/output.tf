
output "ec2_instance_id" {
  description = "Healthcare EC2 instance ID"
  value       = aws_instance.healthcare_devops.id
}

output "ec2_public_ip" {
  description = "Healthcare EC2 public IP"
  value       = aws_instance.healthcare_devops.public_ip
}

output "ec2_public_dns" {
  description = "Healthcare EC2 public DNS"
  value       = aws_instance.healthcare_devops.public_dns
}

output "ec2_ssh_command" {
  description = "SSH connection command"
  value       = "ssh -i ~/.ssh/healthcare-ec2 ubuntu@${aws_instance.healthcare_devops.public_ip}"
}
