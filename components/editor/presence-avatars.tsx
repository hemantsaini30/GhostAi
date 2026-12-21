"use client"

import { UserButton, useAuth } from "@clerk/nextjs"
import { shallow, useOthersMapped } from "@liveblocks/react/suspense"

const MAX_AVATARS = 5

// The same size as the `size-8` collaborator avatars. Passed as a style object
// because Clerk's own styles take precedence over utility classes.
const USER_BUTTON_APPEARANCE = {
  elements: { userButtonAvatarBox: { width: "2rem", height: "2rem" } },
}

const AVATAR_CLASS =
  "flex size-8 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-medium text-copy-primary ring-2 ring-surface-border-subtle"

/** The first letters of the first and last words of a name. */
function getInitials(name: string) {
  const words = name.trim().split(/\s+/)
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words

  return ends.map((word) => word.charAt(0).toUpperCase()).join("")
}

/**
 * The people in the room: collaborators from Liveblocks presence, then the
 * current user as Clerk's `UserButton`.
 */
export function PresenceAvatars() {
  const { userId } = useAuth()
  const others = useOthersMapped(
    (other) => ({ id: other.id, info: other.info }),
    shallow
  )

  // Presence has one entry per connection, so a person with two tabs open
  // appears twice. Until Clerk has loaded, the current user cannot be told apart.
  const collaborators = userId
    ? Array.from(
        new Map(
          others
            .filter(([, other]) => other.id !== userId)
            .map(([, other]) => [other.id, other.info])
        )
      )
    : []
  const overflowCount = collaborators.length - MAX_AVATARS

  return (
    <div className="flex items-center gap-3 rounded-full border border-surface-border bg-surface p-1.5">
      {collaborators.length > 0 && (
        <>
          <ul className="flex -space-x-2 pl-0.5" aria-label="Collaborators">
            {collaborators.slice(0, MAX_AVATARS).map(([id, info]) => (
              <li key={id} className={AVATAR_CLASS} title={info.name}>
                {info.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a small avatar from Clerk's CDN
                  <img
                    src={info.avatar}
                    alt={info.name}
                    className="size-full rounded-full object-cover"
                  />
                ) : (
                  <span role="img" aria-label={info.name}>
                    {getInitials(info.name)}
                  </span>
                )}
              </li>
            ))}
            {overflowCount > 0 && (
              <li
                className={AVATAR_CLASS}
                aria-label={`${overflowCount} more collaborators`}
              >
                +{overflowCount}
              </li>
            )}
          </ul>
          <div aria-hidden className="h-6 w-px bg-surface-border-subtle" />
        </>
      )}
      {/* Holds the space while Clerk loads the button. */}
      <div className="flex size-8 items-center justify-center">
        <UserButton appearance={USER_BUTTON_APPEARANCE} />
      </div>
    </div>
  )
}
