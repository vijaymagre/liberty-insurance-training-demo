#!/usr/bin/env bash
set -euo pipefail
REGION="${AWS_REGION:-ap-south-1}"
echo "Caller identity:"
aws sts get-caller-identity
echo "Region: ${REGION}"
echo "Available AZs:"
aws ec2 describe-availability-zones --region "$REGION" --query 'AvailabilityZones[].ZoneName' --output table
echo "Existing EKS clusters (read-only check):"
aws eks list-clusters --region "$REGION" --output table
echo "CloudFormation stacks matching insurance:"
aws cloudformation list-stacks --region "$REGION" \
  --stack-status-filter CREATE_COMPLETE UPDATE_COMPLETE UPDATE_ROLLBACK_COMPLETE \
  --query "StackSummaries[?contains(StackName, 'insurance')].[StackName,StackStatus]" --output table
