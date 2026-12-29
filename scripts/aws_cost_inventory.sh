#!/usr/bin/env bash
set -euo pipefail
REGION="${AWS_REGION:-ap-south-1}"
echo "EC2 instances:"
aws ec2 describe-instances --region "$REGION" \
  --query "Reservations[].Instances[].[InstanceId,InstanceType,State.Name,Tags[?Key=='Name']|[0].Value]" --output table
echo "NAT gateways:"
aws ec2 describe-nat-gateways --region "$REGION" \
  --query "NatGateways[?State=='available'].[NatGatewayId,State,VpcId]" --output table
echo "RDS instances:"
aws rds describe-db-instances --region "$REGION" \
  --query "DBInstances[].[DBInstanceIdentifier,DBInstanceClass,DBInstanceStatus,MultiAZ]" --output table
echo "ECS clusters:"
aws ecs list-clusters --region "$REGION" --output table
