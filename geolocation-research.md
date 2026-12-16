# Milestone 4: Independent Topic
## Browser Geolocation API

### Introduction
The Browser Geolocation API provides a secure way for web applications to access a device's location, given the user grants permission. This can be used to provide features based on the user's current location.

Wander uses the API for nearby-search, enabling users to view places near them. Additionally, it's used by the directions feature to help users get directions to a place of their choice from their current position.


### How it works
To access the API and use the `Geolocation` object, `navigator.geolocation` is called. When an application tries to get the user's location, the browser prompts the user for permission to retrieve their coordinates.

Once accepted, there are two ways the API can access this data.

- `.getCurrentPosition()`: Retrieves the device's current position when requested. Useful when the user's location is needed only at a particular time. 
- `.watchPosition()`: Registers a handler function that is called when the device's position changes. Useful when an application requires monitoring a user's changing location, like in navigation.

Both methods take up to three arguments:
- **success callback**: A mandatory function that's called when device's coordinates are successfully obtained and receives a GeolocationPosition object containing this data.
- **error callback**: An optional function executed when location retrieval is unsuccessful. It provides error messages and why the request failed. 
- **options**: An optional object providing options for retrieving device position data. 

Moreover, the API requires user permission in a secure HTTPS context to work properly and protect the privacy of location data.

### How Wander uses it
Wander uses the `.getCurrentPosition()` method because nearby-search only requires the user's location when they request it, rather than continously track their movements.

When the user clicks the `Use my location` button and grants permission, their coordinates are retrieved by the Geolocation API using this method. Wander provides it two arguments: a success callback that handles the retrieved coordinates and an error callback that handles unsuccessful requests. 

Upon retrieval, the latitude and longitude are passed to the Results page, and in turn, a request is sent to the OpenTripMap API. It returns nearby places which are then displayed on the webpage.

## Sources
1. **MDN - Geolocation API**: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API

2. **MDN - Geolocation: getCurrentPosition() method**: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition

3. **MDN - Geolocation: watchPosition() method**: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition

4. **GeeksforGeeks - HTML Geolocation getCurrentPosition() Method**: https://www.geeksforgeeks.org/html/html-geolocation-getcurrentposition-method/
