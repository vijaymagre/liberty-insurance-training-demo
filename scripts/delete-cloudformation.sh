#!/usr/bin/env bash
set -euo pipefail
STACK_NAME="${STACK_NAME:-insurance-demo}"
REGION="${AWS_REGION:-ap-south-1}"
echo "WARNING: deleting stack ${STACK_NAME} in ${REGION} can delete billable resources."
read -r -p "Type DELETE-${STACK_NAME} to continue: " CONFIRM
[[ "$CONFIRM" == "DELETE-${STACK_NAME}" ]] || { echo "Cancelled"; exit 1; }
aws cloudformation delete-stack --stack-name "$STACK_NAME" --region "$REGION"
aws cloudformation wait stack-delete-complete --stack-name "$STACK_NAME" --region "$REGION"
