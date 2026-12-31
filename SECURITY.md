# Security Policy

## Reporting a vulnerability

Please do not report exploitable vulnerabilities in public issues. Contact the repository owner privately through GitHub's security reporting feature, if enabled, or use a private contact channel published by the maintainer.

## Secret handling

- Never commit API keys, tokens, passwords, or private user data.
- Use environment variables or a managed secret store.
- Rotate any credential that is accidentally exposed.
- Treat logs and model prompts as potentially sensitive.
