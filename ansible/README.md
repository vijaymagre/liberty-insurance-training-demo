# Ansible: Jenkins host configuration

1. Copy `inventory.ini.example` to `inventory.ini` and replace the host and SSH key path.
2. Confirm the EC2 security group permits SSH only from your current public IP.
3. Run:
   ```bash
   cd ansible
   ansible -i inventory.ini jenkins -m ping
   ansible-playbook -i inventory.ini playbook.yml
   ```
4. Reconnect SSH after Docker group membership changes.

Jenkins controller installation itself is intentionally separate from the build-agent preparation. For a real team, use a managed/HA Jenkins design or ephemeral agents and an EC2 instance profile; do not store AWS access keys in the playbook.
