import { useEffect, useState } from 'react'
import { Anchor, Button, Container, Group, Text } from '@mantine/core'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../stores/useStores.js'

function Header() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const logout = useAuthStore((state) => state.logout)
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem('inseption-theme') || 'dark',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('inseption-theme', theme)
  }, [theme])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  return (
    <header className="site-header">
      <Container size="xl" className="site-header-inner">
        <Group justify="space-between" align="center" wrap="nowrap">
          <Anchor
            component={Link}
            to="/"
            underline="never"
            className="brand-link"
            aria-label="Inseption Chat home"
          >
            <span className="brand-mark" aria-hidden="true">I.</span>
            <span className="brand-copy">
              <span className="brand-name">INSEPTION <span>CHAT</span></span>
              <span className="brand-caption">REAL-TIME WORKSPACE</span>
            </span>
          </Anchor>

          <Group gap="sm" wrap="nowrap">
            <Button
              type="button"
              variant="subtle"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? '☼' : '☾'}
            </Button>
            {token && (
              <>
                <Text className="header-username" size="sm">{username}</Text>
                <Button
                  type="button"
                  className="logout-button"
                  onClick={handleLogout}
                >
                  {t('header.logout')}
                </Button>
              </>
            )}
          </Group>
        </Group>
      </Container>
    </header>
  )
}

export default Header
