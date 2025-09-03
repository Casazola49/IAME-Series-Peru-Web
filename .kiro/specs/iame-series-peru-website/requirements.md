# Requirements Document

## Introduction

IAME Series Perú is a professional karting organization that needs a visually dynamic and manageable website prototype. The site will showcase karting events, news, products, pilots, teams, and tracks with a focus on creating an engaging user experience through advanced animations and 3D visualizations. The website must include a complete content management system for administrators to manage all dynamic content.

## Requirements

### Requirement 1

**User Story:** As a visitor, I want to experience a visually stunning homepage with scroll-based animations, so that I feel engaged and excited about the karting series.

#### Acceptance Criteria

1. WHEN a user visits the homepage THEN the system SHALL display a kart (2D or 3D) that moves along a predefined track route as the user scrolls
2. WHEN a user scrolls down THEN content sections SHALL appear from the sides as the kart advances along the track
3. WHEN the page loads THEN the system SHALL use the IAME Series Perú color palette (blue #0033A0, red #E30613, gray, and white)
4. WHEN scroll animations are triggered THEN the system SHALL use GSAP ScrollTrigger for smooth performance
5. WHEN the homepage loads THEN the visual design and functionality SHALL replicate the experience from https://exost.fr/

### Requirement 2

**User Story:** As a karting enthusiast, I want to view upcoming and past events in a timeline format, so that I can stay informed about the racing calendar.

#### Acceptance Criteria

1. WHEN a user visits /eventos THEN the system SHALL display a timeline with 7 events (4 past, 3 future)
2. WHEN displaying events THEN the system SHALL show event name, date, track, and status
3. WHEN an event is in the past THEN the system SHALL display results if available
4. WHEN an event is upcoming THEN the system SHALL highlight it as a future event

### Requirement 3

**User Story:** As a visitor, I want to read karting news and articles, so that I can stay updated with the latest information.

#### Acceptance Criteria

1. WHEN a user visits /noticias THEN the system SHALL display a list of news articles
2. WHEN a user clicks on a news article THEN the system SHALL navigate to a detailed article page
3. WHEN displaying news THEN the system SHALL show title, main image, and excerpt
4. WHEN viewing article details THEN the system SHALL display full content and image gallery

### Requirement 4

**User Story:** As a potential customer, I want to browse karting products with interactive 3D visualization, so that I can better understand the products before purchasing.

#### Acceptance Criteria

1. WHEN a user visits /productos THEN the system SHALL display an infinite carousel of featured products at the top
2. WHEN viewing products THEN the system SHALL show an interactive 3D kart viewer using React Three Fiber
3. WHEN a user interacts with the 3D model THEN the system SHALL allow clicking on individual parts (chassis, engine, wheels, etc.) to display their specific information and images
4. WHEN displaying the 3D kart THEN the system SHALL highlight the engine component
5. WHEN browsing products THEN the system SHALL show name, description, price, and images for each product

### Requirement 5

**User Story:** As a fan, I want to explore information about pilots and teams with filtering capabilities, so that I can follow my favorite competitors.

#### Acceptance Criteria

1. WHEN a user visits /pilotos-y-equipos THEN the system SHALL provide filter options for pilots, teams, or podiums
2. WHEN filtering by pilots THEN the system SHALL display pilot name, number, photo, and team affiliation
3. WHEN filtering by teams THEN the system SHALL show team name, logo, origin, and team colors
4. WHEN filtering by podiums THEN the system SHALL display race results and standings

### Requirement 6

**User Story:** As a racing enthusiast, I want to explore track information with 3D models and detailed data, so that I can learn about each racing venue.

#### Acceptance Criteria

1. WHEN a user visits /pistas THEN the system SHALL display a list of all tracks
2. WHEN a user clicks on a track THEN the system SHALL navigate to a detailed track page
3. WHEN viewing track details THEN the system SHALL display a 3D model of the track layout
4. WHEN on a track page THEN the system SHALL show track name, location, layout image, and image gallery

### Requirement 7

**User Story:** As someone interested in karting, I want to learn how to become a pilot through a persuasive page, so that I can get started in the sport.

#### Acceptance Criteria

1. WHEN a user visits /como-ser-piloto THEN the system SHALL display visually persuasive content about becoming a pilot
2. WHEN viewing the page THEN the system SHALL include step-by-step guidance
3. WHEN displaying content THEN the system SHALL use engaging visuals and animations

### Requirement 8

**User Story:** As a participant, I want to access racing regulations through embedded PDFs, so that I can understand the rules and download official documents.

#### Acceptance Criteria

1. WHEN a user visits /reglamentos THEN the system SHALL display an embedded PDF viewer (non-downloadable)
2. WHEN viewing regulations THEN the system SHALL provide a download button for a separate official PDF
3. WHEN the PDF is embedded THEN the system SHALL prevent direct downloading of the embedded document

### Requirement 9

**User Story:** As a visitor, I want to learn about the organization through an informative about page, so that I can understand IAME Series Perú's mission and history.

#### Acceptance Criteria

1. WHEN a user visits /quienes-somos THEN the system SHALL display organization information
2. WHEN viewing the page THEN the system SHALL show mission, history, and team information
3. WHEN displaying content THEN the system SHALL maintain consistent branding and design

### Requirement 10

**User Story:** As a fan, I want to browse photos and videos from events, so that I can relive exciting moments and share content.

#### Acceptance Criteria

1. WHEN a user visits /galeria THEN the system SHALL display a gallery of images managed through Cloudinary
2. WHEN browsing media THEN the system SHALL show embedded videos from TikTok and Instagram
3. WHEN viewing images THEN the system SHALL provide optimized loading and responsive display
4. WHEN accessing videos THEN the system SHALL embed social media content properly

### Requirement 11

**User Story:** As a visitor, I want to contact the organization easily, so that I can get information or support.

#### Acceptance Criteria

1. WHEN a user visits /contactanos THEN the system SHALL display a contact form
2. WHEN submitting the form THEN the system SHALL validate all required fields
3. WHEN form is submitted successfully THEN the system SHALL show a confirmation message
4. WHEN displaying contact info THEN the system SHALL include relevant contact details

### Requirement 12

**User Story:** As an administrator, I want to manage all website content through a comprehensive admin panel, so that I can keep the site updated without technical knowledge.

#### Acceptance Criteria

1. WHEN an admin accesses /admin THEN the system SHALL require authentication
2. WHEN authenticated THEN the system SHALL provide CRUD operations for all content types (events, news, products, pilots, teams, tracks)
3. WHEN managing news THEN the system SHALL provide rich text editing and image upload capabilities
4. WHEN managing products THEN the system SHALL allow updating product details, prices, and images
5. WHEN managing pilots and teams THEN the system SHALL provide forms for all relevant data fields
6. WHEN managing content with media THEN the system SHALL integrate image uploads directly to Cloudinary and 3D model/PDF uploads to Firebase Storage through the admin forms
7. WHEN making changes THEN the system SHALL persist all data to the Firestore database

### Requirement 13

**User Story:** As a system, I need to store and retrieve data efficiently, so that the website performs well and data is reliable.

#### Acceptance Criteria

1. WHEN storing events THEN the system SHALL use Firestore collection with fields: name, date, trackId, status, results
2. WHEN storing news THEN the system SHALL use Firestore collection with fields: title, slug, mainImage, content, gallery
3. WHEN storing products THEN the system SHALL use Firestore collection with fields: name, description, price, images, featured
4. WHEN storing pilots THEN the system SHALL use Firestore collection with fields: fullName, number, photo, teamId
5. WHEN storing teams THEN the system SHALL use Firestore collection with fields: name, logo, origin, colorHex
6. WHEN storing tracks THEN the system SHALL use Firestore collection with fields: name, location, layoutImage, 3dModelUrl
7. WHEN handling file uploads THEN the system SHALL use Firebase Storage for PDFs and other documents
8. WHEN managing images THEN the system SHALL integrate with Cloudinary for optimization and delivery

### Requirement 14

**User Story:** As a user on any device, I want the website to be responsive and performant, so that I have a great experience regardless of my device.

#### Acceptance Criteria

1. WHEN accessing the site on mobile THEN the system SHALL display a responsive layout
2. WHEN loading pages THEN the system SHALL optimize images and assets for fast loading
3. WHEN using animations THEN the system SHALL maintain smooth performance across devices
4. WHEN navigating THEN the system SHALL provide consistent user experience on all screen sizes

### Requirement 15

**User Story:** As a developer, I want the codebase to be well-structured and maintainable, so that future development is efficient.

#### Acceptance Criteria

1. WHEN building the application THEN the system SHALL use Next.js with App Router
2. WHEN writing code THEN the system SHALL use TypeScript for type safety
3. WHEN styling components THEN the system SHALL use Tailwind CSS for consistent design
4. WHEN implementing animations THEN the system SHALL use GSAP for complex scroll animations and Framer Motion for UI micro-interactions
5. WHEN rendering 3D content THEN the system SHALL use React Three Fiber and Drei
6. WHEN deploying THEN the system SHALL be optimized for Vercel deployment