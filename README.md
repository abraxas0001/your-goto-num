# YourGoTo Number - Virtual Phone Number Service

A modern web application for purchasing virtual phone numbers for SMS verification on platforms like Telegram, WhatsApp, Google, Facebook, and more.

## Features

- 🌍 **150+ Countries** - Access virtual numbers from countries worldwide
- 📱 **Multiple Services** - Support for Telegram, WhatsApp, Google, Facebook, Instagram, Twitter, and more
- ⚡ **Instant Delivery** - Get your virtual number instantly
- 💰 **Flexible Pricing** - Pay only for what you use, with both free and premium options
- 🔄 **Real-time Status** - Automatic SMS code delivery and status updates
- 📊 **User Dashboard** - Track all your active numbers in one place

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: GrizzlySMS API Integration
- **Storage**: LocalStorage for client-side data persistence

## Setup Instructions

1. **Clone or download** this project to your local machine

2. **Open the project**:
   - Simply open `index.html` in a modern web browser
   - Or use a local server for better performance:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     ```

3. **Configure API** (if needed):
   - The API key is already configured in `app.js`
   - If you need to change it, edit the `API_CONFIG` object in `app.js`

## How to Use

1. **Select a Service**: Choose the platform you want to verify (e.g., Telegram, WhatsApp)
2. **Choose a Country**: Select your preferred country from the list
3. **Get Number**: Click "Get Number Now" to receive your virtual number
4. **Use the Number**: Copy the number and use it for verification
5. **Receive SMS**: The SMS code will appear automatically in your dashboard
6. **Complete or Cancel**: Mark the activation as complete or cancel if not needed

## API Integration

This application uses the GrizzlySMS API with the following endpoints:

- **Get Number**: Request a new virtual number
- **Get Status**: Check activation status and retrieve SMS codes
- **Set Status**: Update activation status (cancel, complete, etc.)
- **Get Balance**: Check your current account balance
- **Get Prices**: Retrieve pricing for different countries and services

## File Structure

```
your-goto-number/
├── index.html          # Main HTML file
├── styles.css          # Styling and layout
├── app.js             # JavaScript logic and API integration
└── README.md          # This file
```

## Features Explained

### Service Selection
- Pre-configured popular services with icons
- Search functionality to filter services
- Visual feedback on selection

### Country Selection
- 20+ popular countries with flags
- Real-time pricing display
- Search functionality
- Optional maximum price filter

### Active Numbers Dashboard
- Real-time status updates
- SMS code display
- Action buttons (Check Status, Complete, Cancel)
- Automatic polling for new SMS codes

### Balance Management
- Real-time balance display
- Ready for payment integration (Stripe, PayPal, etc.)

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## Security Notes

- API key is stored in the frontend for demonstration purposes
- For production use, implement a backend proxy to secure the API key
- Consider implementing user authentication
- Add HTTPS for secure communication

## Future Enhancements

- [ ] User authentication system
- [ ] Payment gateway integration (Stripe, PayPal)
- [ ] Backend API proxy for security
- [ ] User account management
- [ ] Transaction history
- [ ] Email notifications
- [ ] Mobile app version
- [ ] Admin dashboard
- [ ] Referral system
- [ ] Multi-language support

## Support

For issues or questions:
- Check the [API Documentation](https://grizzlysms.com/api)
- Contact support through the website

## License

This project is provided as-is for demonstration purposes.

## Credits

- API Provider: GrizzlySMS
- Developer: YourGoTo Number Team
- Version: 1.0.0
