# How to Access HKFR

## Live Application

Access HKFR at: **[https://hkfr.live](https://hkfr.live)**

## Account Registration

!!! info "Registration Required"
    HKFR requires user registration. There are no pre-created accounts - all users must register individually.

### Steps to Register

1. **Navigate to HKFR**: Go to [https://hkfr.live](https://hkfr.live)
2. **Click Register**: Find the registration link on the homepage
3. **Fill Registration Form**:
   - Email address (used as username)
   - Strong password
   - Company information (optional)
4. **Verify Email**: Check your email for verification link
5. **Complete Setup**: Follow email verification process

### First Login

After successful registration and email verification:

1. **Login**: Use your email and password
2. **Dashboard Access**: You'll be directed to your document dashboard
3. **Empty State**: Initially, you'll see an empty document list
4. **Create First Report**: Start by creating your first report

## System Requirements

### Browser Support
- **Chrome**: Version 90+ (Recommended)
- **Firefox**: Version 88+
- **Safari**: Version 14+
- **Edge**: Version 90+

### Network Requirements
- Stable internet connection
- HTTPS support required
- JavaScript must be enabled

## Authentication System

HKFR uses JWT (JSON Web Token) based authentication:

- **Session Management**: Automatic session refresh
- **Security**: Secure token-based authentication
- **Timeout**: Sessions expire after extended inactivity
- **Multi-device**: Can be accessed from multiple devices simultaneously

## Troubleshooting Access Issues

### Common Issues

#### Registration Problems
```
Problem: Email verification not received
Solution: 
- Check spam/junk folder
- Ensure email address is correct
- Try registering again if needed
```

#### Login Issues
```
Problem: Cannot login with correct credentials
Solution:
- Verify email is confirmed
- Check password caps lock
- Clear browser cache and cookies
- Try incognito/private browsing mode
```

#### Connection Problems
```
Problem: Cannot reach https://hkfr.live
Solution:
- Check internet connection
- Verify HTTPS is supported
- Try different browser
- Check corporate firewall settings
```

### Browser-Specific Issues

=== "Chrome"
    - Clear cache: `Ctrl+Shift+Del` (Windows) or `Cmd+Shift+Del` (Mac)
    - Disable extensions temporarily
    - Check if JavaScript is enabled

=== "Firefox"
    - Clear cache and data
    - Check Enhanced Tracking Protection settings
    - Ensure cookies are allowed for hkfr.live

=== "Safari"
    - Enable JavaScript in Preferences
    - Allow cookies from hkfr.live
    - Clear website data

## Security Considerations

### Account Security
- Use strong, unique passwords
- Don't share login credentials
- Log out when using shared computers
- Report suspicious activity immediately

### Data Protection
- All communications use HTTPS encryption
- Document data is secured in cloud storage
- Regular security updates and monitoring

## Getting Help

If you continue to experience access issues:

1. **Check Status**: Verify if hkfr.live is accessible
2. **Documentation**: Review this documentation
3. **Contact Support**: Reach out via GitHub issues
4. **Technical Support**: Contact Zhen Yuan (@zhenyuan1001) for urgent issues

## Next Steps

Once you have access:
- [Create your first report](creating-reports.md)
- [Learn about collaboration features](collaboration.md)
- [Explore the developer documentation](../developer/overview.md)