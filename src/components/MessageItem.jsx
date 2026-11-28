import { Avatar, Flex, Group, Text } from '@mantine/core'

const avatarPalette = [
  '#7f1d1d',
  '#7c2d12',
  '#713f12',
  '#374151',
  '#4338ca',
  '#6b2148',
  '#155e75',
  '#365314',
]

function getInitials(username) {
  const normalizedUsername = (username || 'User').trim()
  const parts = normalizedUsername.split(/[\s._-]+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }

  return normalizedUsername.slice(0, 2).toUpperCase()
}

function getAvatarColor(username) {
  const normalizedUsername = (username || 'User').toLowerCase()
  const hash = [...normalizedUsername].reduce(
    (value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0,
    0,
  )

  return avatarPalette[hash % avatarPalette.length]
}

function getMessageDate(message) {
  const timestamp = [
    message.createdAt,
    message.created_at,
    message.sentAt,
    message.sent_at,
    message.timestamp,
  ].find((value) => value !== undefined && value !== null && value !== '')

  if (timestamp === undefined) return null

  const date = typeof timestamp === 'number'
    ? new Date(timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp)
    : new Date(timestamp)

  return Number.isNaN(date.getTime()) ? null : date
}

function MessageItem({
  message,
  currentUsername,
  unknownUserLabel,
  unavailableTimeLabel,
}) {
  const username = message.username || unknownUserLabel
  const isOwnMessage = username.trim().toLowerCase()
    === (currentUsername || '').trim().toLowerCase()
  const messageDate = getMessageDate(message)
  const locale = document.documentElement.lang || navigator.language || 'en'
  const formattedDate = messageDate
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(messageDate)
    : unavailableTimeLabel

  return (
    <Flex
      component="article"
      className={`message-row ${isOwnMessage ? 'is-own' : ''}`}
      direction={isOwnMessage ? 'row-reverse' : 'row'}
      align="flex-end"
      gap="sm"
      w="fit-content"
      maw="min(88%, 580px)"
    >
      <Avatar
        className="message-avatar"
        size={38}
        radius="xl"
        color="white"
        style={{ backgroundColor: getAvatarColor(username) }}
        aria-label={`Avatar de ${username}`}
      >
        {getInitials(username)}
      </Avatar>

      <Flex
        direction="column"
        className={`chat-message ${isOwnMessage ? 'is-own' : ''}`}
        gap={8}
      >
        <Group
          className="message-meta"
          justify="space-between"
          align="center"
          gap="md"
          wrap="nowrap"
        >
          <Text className="message-author" size="xs" fw={700}>
            {username}
          </Text>
          <Text
            component="time"
            className="message-time"
            size="xs"
            c="dimmed"
            dateTime={messageDate?.toISOString()}
            title={messageDate?.toLocaleString(locale) || unavailableTimeLabel}
          >
            {formattedDate}
          </Text>
        </Group>

        <Text className="message-body" size="sm" lh={1.5}>
          {message.body}
        </Text>
      </Flex>
    </Flex>
  )
}

export default MessageItem
