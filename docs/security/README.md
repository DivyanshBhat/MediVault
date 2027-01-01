# MediVault Security Engineering

Security is a design constraint for MediVault, not a final testing phase.

## Development rules

1. Use synthetic data only during development and testing.
2. Never commit credentials, tokens, private keys, certificates, database dumps, or medical documents.
3. Treat every client as untrusted. Enforce authorization in the backend and verify database/storage access independently.
4. Do not implement authentication, cryptography, or access-control mechanisms from copied snippets without understanding their security properties and failure modes.
5. Record security-sensitive architectural decisions and their rationale.
6. Test both allowed and denied access paths.
7. Do not use the system with real patient data until privacy, operational, and independent security reviews are complete.

## Learning scope

The initial learning path is application security, with emphasis on:

- Security foundations and threat modelling
- HTTP, browser security, and API security
- Authentication, sessions, and authorization
- Multi-tenant data isolation and access control
- Cryptography and key management
- PostgreSQL and cloud-storage security
- Secure file upload and download workflows
- Security testing, logging, backups, and incident response

## Reference material

- OWASP Application Security Verification Standard (ASVS): https://owasp.org/www-project-application-security-verification-standard/
- OWASP API Security Project: https://owasp.org/www-project-api-security/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- PortSwigger Web Security Academy: https://portswigger.net/web-security

These references are learning and verification resources, not proof that MediVault is secure.

## Security decision record template

For each significant security decision, document:

- Asset and security objective
- Threat and attack scenario
- Trust boundary
- Chosen control and alternatives considered
- Failure modes and residual risk
- Verification method and test evidence
- Review date and reviewer

## Production gate

No real patient data or public production launch until the system has completed an independent security assessment, privacy/legal review, backup and recovery validation, and operational readiness checks.
