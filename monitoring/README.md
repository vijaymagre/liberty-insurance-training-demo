# Monitoring

## Local Prometheus + Grafana
```bash
docker compose -f docker-compose.yml -f monitoring/docker-compose.monitoring.yml up -d
```
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000 (local demo default shown in compose; change it immediately)

Prometheus scrapes the API `/metrics` starter endpoint. Add application-specific counters, latency histograms and database pool metrics before relying on it for operations.

## AWS
CloudFormation creates CloudWatch log group and ALB alarms and enables ECS Container Insights and RDS PostgreSQL log export. Import `cloudwatch-dashboard.json` after replacing the ALB dimension placeholder.
