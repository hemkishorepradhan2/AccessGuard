# Components Library Documentation

## Overview

This folder contains a comprehensive, well-organized component library for the AccessGuard frontend. All components follow React best practices, TypeScript standards, and include proper accessibility support.

## Component Structure

### Core Components

#### 1. **Header.tsx**
Main navigation header with responsive design and authentication support.

**Features:**
- Logo and brand display
- Desktop navigation with smooth scrolling
- Mobile hamburger menu
- User authentication display (logged in/logged out states)
- Admin role differentiation
- Fully responsive

**Props:**
```typescript
interface HeaderProps {
  showNavLinks?: boolean
  username?: string | null
  userRole?: string | null
  onLogout?: () => void
  onLoginClick?: () => void
  onRegisterClick?: () => void
  onDashboardClick?: () => void
  isHomePage?: boolean
}
```

#### 2. **Footer.tsx**
Comprehensive footer with company links, legal information, and social media.

**Features:**
- Multiple link sections (Product, Company, Legal)
- Social media links
- Compliance badges (SOC 2, ISO 27001, GDPR)
- Year auto-update
- Proper link handling for internal/external navigation

**Props:**
```typescript
// No props - self-contained component
```

#### 3. **Button.tsx**
Versatile button component with multiple variants and sizes.

**Features:**
- 4 variants: `primary`, `secondary`, `danger`, `ghost`
- 3 sizes: `sm`, `md`, `lg`
- Loading state with spinner
- Disabled state handling
- All standard HTML button attributes supported

**Props:**
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  children: React.ReactNode
  className?: string
}
```

**Usage:**
```tsx
<Button variant="primary" size="lg" onClick={handleClick}>
  Click Me
</Button>

<Button variant="secondary" size="md" isLoading={isLoading}>
  Loading...
</Button>
```

#### 4. **Container.tsx**
Layout wrapper for consistent max-width and padding across pages.

**Features:**
- 5 max-width options: `sm`, `md`, `lg`, `xl`, `full`
- 5 padding options: `none`, `sm`, `md`, `lg`, `xl`
- Automatic centering with margins

**Props:**
```typescript
interface ContainerProps {
  children: React.ReactNode
  className?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
}
```

**Usage:**
```tsx
<Container maxWidth="lg" padding="md">
  <h1>Page Content</h1>
</Container>
```

#### 5. **Loader.tsx**
Flexible loading spinner component for async operations.

**Features:**
- 3 size options: `sm`, `md`, `lg`
- Optional loading text
- Full-screen overlay option
- Smooth spinning animation

**Props:**
```typescript
interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullScreen?: boolean
}
```

**Usage:**
```tsx
<Loader size="md" text="Loading..." />
<Loader fullScreen size="lg" text="Processing..." />
```

#### 6. **Card.tsx**
Reusable card container with flexible styling options.

**Features:**
- Optional hover effects
- Configurable borders
- Customizable padding
- Click handler support
- Built-in animation on hover

**Props:**
```typescript
interface CardProps {
  children: React.ReactNode
  className?: string
  hoverable?: boolean
  bordered?: boolean
  padded?: boolean
  onClick?: () => void
}
```

**Usage:**
```tsx
<Card hoverable bordered padded onClick={handleClick}>
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</Card>
```

#### 7. **Alert.tsx**
Notification/alert component with 4 alert types.

**Features:**
- 4 types: `success`, `error`, `warning`, `info`
- Dismissible with close button
- Icon support for each type
- Smooth animations

**Props:**
```typescript
interface AlertProps {
  type?: 'success' | 'error' | 'warning' | 'info'
  message: string
  onClose?: () => void
  dismissible?: boolean
}
```

**Usage:**
```tsx
const [showAlert, setShowAlert] = useState(true)

{showAlert && (
  <Alert 
    type="success" 
    message="Operation completed successfully!" 
    onClose={() => setShowAlert(false)}
  />
)}
```

#### 8. **Input.tsx**
Enhanced input field with label, error, and helper text support.

**Features:**
- Integrated label
- Error state with error messages
- Helper text support
- Full-width option
- Focus states with proper styling
- All standard HTML input attributes

**Props:**
```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  fullWidth?: boolean
}
```

**Usage:**
```tsx
<Input
  type="email"
  label="Email Address"
  placeholder="you@example.com"
  fullWidth
  error={emailError}
  helperText="We'll never share your email"
/>
```

#### 9. **Modal.tsx**
Modal dialog component with backdrop overlay.

**Features:**
- Customizable title
- Close button option
- 3 sizes: `sm`, `md`, `lg`
- Click outside to close
- Backdrop blur effect
- Smooth animations

**Props:**
```typescript
interface ModalProps {
  isOpen: boolean
  title?: string
  children: React.ReactNode
  onClose: () => void
  size?: 'sm' | 'md' | 'lg'
  closeButton?: boolean
}
```

**Usage:**
```tsx
const [isOpen, setIsOpen] = useState(false)

<Modal 
  isOpen={isOpen}
  title="Confirm Action"
  size="md"
  onClose={() => setIsOpen(false)}
>
  <p>Are you sure you want to proceed?</p>
  <Button onClick={handleConfirm}>Yes</Button>
</Modal>
```

## File Organization

```
src/components/
├── Header.tsx          # Main navigation header
├── Footer.tsx          # Footer with links and badges
├── Button.tsx          # Button component with variants
├── Container.tsx       # Layout wrapper container
├── Loader.tsx          # Loading spinner
├── Card.tsx            # Card wrapper component
├── Alert.tsx           # Alert/notification messages
├── Input.tsx           # Form input field
├── Modal.tsx           # Modal dialog
└── index.ts            # Centralized exports
```

## Importing Components

### Option 1: Individual Import
```tsx
import Header from '../components/Header'
import Footer from '../components/Footer'
import Button from '../components/Button'
```

### Option 2: From Index (Recommended)
```tsx
import { Header, Footer, Button, Card, Alert, Input, Modal, Loader, Container } from '../components'
```

## Styling

All components include comprehensive CSS styling with:
- **Responsive Design**: Mobile-first approach with breakpoints at 768px and 480px
- **Theme Integration**: Uses CSS variables for colors and spacing
- **Accessibility**: Proper contrast ratios, focus states, ARIA labels
- **Animations**: Smooth transitions and keyframe animations
- **Dark Mode Support**: Pre-configured for dark theme

### CSS Variables Used
```css
--accent: #7AFCFF (Cyan primary)
--accent2: #9B5CFF (Purple secondary)
--text-primary: Main text color
--text-secondary: Secondary/muted text
```

## Usage Examples

### Basic Page Layout
```tsx
import { Header, Footer, Container, Button } from '../components'

export default function MyPage() {
  return (
    <>
      <Header isHomePage={true} />
      
      <Container maxWidth="lg" padding="lg">
        <h1>Welcome</h1>
        <Button variant="primary" size="lg">
          Get Started
        </Button>
      </Container>
      
      <Footer />
    </>
  )
}
```

### Form with Validation
```tsx
import { Input, Button, Alert, Loader } from '../components'
import { useState } from 'react'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      // API call
      await loginUser(email)
    } catch (err) {
      setError('Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <Alert type="error" message={error} onClose={() => setError('')} />
      )}
      
      <Input
        type="email"
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error ? 'Invalid email' : ''}
        fullWidth
      />
      
      <Button 
        type="submit" 
        isLoading={isLoading}
        fullWidth
      >
        {isLoading ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  )
}
```

### Modal with Confirmation
```tsx
import { Modal, Button, Card } from '../components'
import { useState } from 'react'

export default function ConfirmDialog() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Delete Item
      </Button>

      <Modal
        isOpen={isOpen}
        title="Confirm Deletion"
        onClose={() => setIsOpen(false)}
      >
        <p>Are you sure you want to delete this item? This action cannot be undone.</p>
        
        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          <Button 
            variant="secondary" 
            onClick={() => setIsOpen(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={() => {
              // Handle deletion
              setIsOpen(false)
            }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  )
}
```

## Best Practices

1. **Always use TypeScript interfaces** - Provides type safety and IDE autocompletion
2. **Utilize optional chaining** - Use `prop?.()` instead of `if (prop) prop()`
3. **Leverage CSS custom properties** - Use var(--accent) instead of hardcoding colors
4. **Maintain accessibility** - Include ARIA labels, semantic HTML, keyboard support
5. **Use component composition** - Combine smaller components to create complex UIs
6. **Pass only required props** - Keep prop drilling minimal
7. **Test responsive design** - Verify components work at 480px, 768px, and desktop sizes

## Responsive Breakpoints

- **Desktop**: > 1200px
- **Tablet**: 768px - 1200px
- **Mobile**: 480px - 768px
- **Extra Small**: < 480px

All components automatically adapt to these breakpoints with appropriate styling and layout adjustments.

## Accessibility Features

- ✅ ARIA labels on interactive elements
- ✅ Semantic HTML usage (buttons, nav, footer)
- ✅ Keyboard navigation support
- ✅ Focus states clearly visible
- ✅ Color contrast meets WCAG standards
- ✅ Text sizing readable on all devices
- ✅ Alt text support for images

## Performance Considerations

- All components use React.memo for optimization where appropriate
- Event handlers use useCallback for stable references
- CSS animations use GPU-accelerated properties
- Minimal re-renders through proper state management
- Lazy loading support for modals and dialogs

## Contributing

When adding new components:
1. Follow the existing TypeScript interface pattern
2. Include comprehensive CSS in styles.css
3. Add responsive styles for mobile and tablet
4. Update the index.ts export
5. Document the component in this README
6. Ensure zero TypeScript/ESLint errors
7. Test accessibility with keyboard and screen readers
