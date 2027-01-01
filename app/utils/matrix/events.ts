import type { EventTimelineSet, Room, ImageContent } from 'matrix-js-sdk'
import type {
  RoomAvatarEventContent,
  RoomCanonicalAliasEventContent,
  RoomGuestAccessEventContent,
  RoomJoinRulesEventContent,
  RoomMemberEventContent,
  RoomNameEventContent,
  RoomTopicEventContent,
} from 'matrix-js-sdk/lib/types'

import { Direction, EventType, Filter, GuestAccess, KnownMembership, MatrixEvent, RelationType } from 'matrix-js-sdk'

import type { Translate } from '../i18n'

export type FilterMatrixEventPredicate = EventType | string | ((event: MatrixEvent) => boolean)

export function filterMatrixEvents(
  events: MatrixEvent[],
  predicate: FilterMatrixEventPredicate | FilterMatrixEventPredicate[],
  exclude = true,
) {
  const predicates = Array.isArray(predicate) ? predicate : [predicate]

  const matchesAny = (event: MatrixEvent) =>
    predicates.some(p => (typeof p === 'function' ? p(event) : event.getType() === p))

  return events.filter(event => matchesAny(event) !== exclude)
}

export function isEditEvent(event: MatrixEvent) {
  return event.isRelation(RelationType.Replace)
}

export function checkReplyEvent(event: MatrixEvent) {
  return event.replyEventId !== undefined
}

const BLOCK_TAGS = new Set([
  'body',
  'blockquote',
  'div',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'li',
  'ol',
  'p',
  'pre',
  'table',
  'tbody',
  'thead',
  'tr',
  'ul',
])

type AllowedTag = (typeof MATRIX__ALLOWED_TAGS)[number]

export type MessageNode =
  | { type: 'text'; value: string }
  | { type: 'emoji'; unicode: string }
  | { type: 'custom-emoji'; url: string; shortcode: string | undefined; alt: string | undefined }
  | { type: 'codeblock'; value: string; language: string | undefined }
  | { type: 'codespan'; value: string }
  | { type: 'mention'; mentionType: MentionType; value: string; text: string | undefined }
  | { type: 'link'; href: string; children: MessageNode[] }
  | {
      type: 'element'
      tag: AllowedTag
      attrs?: {
        href?: string
        target?: string
        start?: number
      }
      children: MessageNode[]
    }
  | { type: 'spoiler'; reason?: string; children: MessageNode[] }
  | { type: 'math'; latex: string; fallback: MessageNode[] }
  | { type: 'image'; mxcUrl: string; alt?: string; width?: number; height?: number }

export function splitEmojiText(text: string): MessageNode[] {
  // odd indices are always emoji unicode
  return text
    .split(REGEX__EMOJI_STRICT)
    .flatMap((part, i): MessageNode[] =>
      !part ? [] : i % 2 ? [{ type: 'emoji', unicode: part }] : [{ type: 'text', value: part }],
    )
}

const EMOJI_WRAPPER_TAGS = new Set<AllowedTag>(['p', 'span', 'div'])
export function isEmojiOnly(nodes: MessageNode[], max = 27): boolean {
  const flat = nodes
    .flatMap(n => (n.type === 'element' && EMOJI_WRAPPER_TAGS.has(n.tag) ? n.children : n))
    .filter(n => n.type !== 'text' || n.value.trim())
  return flat.length > 0 && flat.length <= max && flat.every(n => n.type === 'emoji' || n.type === 'custom-emoji')
}

export function createMessageNodes(el: HTMLElement) {
  const nodes: MessageNode[] = []

  function transform(el: HTMLElement) {
    const isBlock = BLOCK_TAGS.has(el.tagName.toLowerCase())

    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const value = node.nodeValue ?? ''
        if (isBlock && !value.trim()) continue

        nodes.push(...splitEmojiText(value))

        continue
      }

      if (!(node instanceof HTMLElement)) continue

      // codespan
      if (node.tagName.toLowerCase() === 'code') {
        nodes.push({
          type: 'codespan',
          value: node.textContent ?? '',
        })
      }

      // codeblock
      else if (node.tagName.toLowerCase() === 'pre') {
        const code = node.querySelector('code')
        nodes.push({
          language: code?.classList
            .values()
            .find(cls => cls.startsWith('language-'))
            ?.replace('language-', ''),
          type: 'codeblock',
          value: (code ?? node).textContent ?? '',
        })
      }

      // mention
      else if (node.tagName.toLowerCase() === 'a') {
        const href = decode(node.getAttribute('href') ?? '')
        const { type, value } = resolveMentionHref(href)
        if (type !== 'unknown') {
          nodes.push({
            mentionType: type,
            text: node.textContent,
            type: 'mention',
            value,
          })
        } else {
          nodes.push({
            children: createMessageNodes(node),
            href,
            type: 'link',
          })
        }
      }

      // image or custom emoji
      else if (node.tagName.toLowerCase() === 'img') {
        const src = node.getAttribute('src')
        if (!src) continue

        if (node.hasAttribute('data-mx-emoticon')) {
          const alt = node.getAttribute('alt') ?? undefined
          const shortcode = alt ?? node.getAttribute('title') ?? undefined
          nodes.push({
            alt,
            shortcode,
            type: 'custom-emoji',
            url: src,
          })
        } else {
          nodes.push({
            alt: node.getAttribute('alt') ?? undefined,
            height: Number(node.getAttribute('height')) || undefined,
            mxcUrl: src,
            type: 'image',
            width: Number(node.getAttribute('width')) || undefined,
          })
        }
      }

      // default
      else {
        nodes.push({
          attrs: readRenderAttrs(node),
          children: createMessageNodes(node),
          tag: node.tagName.toLowerCase() as AllowedTag,
          type: 'element',
        })
      }
    }
  }

  transform(el)

  return nodes
}

export function getFirstLineNodes(nodes: MessageNode[]): MessageNode[] {
  let done = false

  function resolve(nodes: MessageNode[]): MessageNode[] {
    const out: MessageNode[] = []
    for (const node of nodes) {
      if (done) break

      if (node.type === 'codeblock') {
        out.push({ type: 'codespan', value: node.value.trimStart().split('\n', 1)[0]! })
        done = true
      } else if (node.type === 'element' && node.tag === 'br') {
        done = true
      } else if (node.type === 'element' && BLOCK_TAGS.has(node.tag)) {
        out.push(...resolve(node.children))
        if (out.length) done = true
      } else if ('children' in node) {
        out.push({ ...node, children: resolve(node.children) })
      } else {
        out.push(node)
      }
    }
    return out
  }

  return resolve(nodes)
}

export function getEventRelations(room: Room, event: MaybeEventOrId, relationType: RelationType, eventType: EventType) {
  const eventId = resolveEventId(event)
  if (!eventId) return

  const tl = room.getUnfilteredTimelineSet()

  return tl.relations.getChildEventsForEvent(eventId, relationType, eventType)
}

export type EventReactions = Map<string, { events: Set<MatrixEvent>; shortcode?: string }>
export function getEventReactions(room: Room, event: MaybeEventOrId): EventReactions | undefined {
  const reactions = getEventRelations(room, event, RelationType.Annotation, EventType.Reaction)
  const annotations = reactions?.getSortedAnnotationsByKey()
  if (!annotations) return

  const filteredAnnotations: EventReactions = new Map()
  for (const [reaction, events] of annotations) {
    if (!events.size || typeof reaction !== 'string') continue

    let shortcode: string | undefined

    const dedupedMemberEvents = new Map<string, MatrixEvent>()
    for (const event of events) {
      if (event.isRedacted()) continue

      const sender = event.getSender()
      if (!sender) continue

      if (!shortcode) {
        if (REGEX__EMOJI_STRICT.test(reaction)) {
          shortcode = getShortcodesFromUnicode(reaction)[0]
        } else {
          const content = event.getContent<{ shortcode?: string; 'com.beeper.reaction.shortcode'?: string }>()
          const raw = content.shortcode ?? content['com.beeper.reaction.shortcode']
          if (raw) shortcode = raw.replace(REGEX__EMOJI_CUSTOM, '')
        }
      }

      const storedEvent = dedupedMemberEvents.get(sender)
      const storedTs = storedEvent?.getTs()
      if (isUndefined(storedTs)) dedupedMemberEvents.set(sender, event)
      else {
        if (event.getTs() > storedTs) dedupedMemberEvents.set(sender, event)
      }
    }

    if (dedupedMemberEvents.size)
      filteredAnnotations.set(reaction, { events: new Set(dedupedMemberEvents.values()), shortcode })
  }

  return filteredAnnotations
}

export function getImageBlurhash(content: ImageContent | undefined) {
  return content?.info?.['xyz.amorgan.blurhash']
}

export function isUserReacting(
  room: Room,
  event: MatrixEvent,
  user: MaybeUserOrId,
  targetReaction: string,
): MatrixEvent | undefined {
  const userId = resolveUserId(user)

  const reactions = getEventReactions(room, event)
  if (!reactions) return

  const annotation = reactions.get(targetReaction)
  if (!annotation) return

  let userReactionEvent: MatrixEvent | undefined
  annotation.events.forEach(event => {
    if (event.getSender() === userId) userReactionEvent = event
  })

  return userReactionEvent
}

// https://github.com/cinnyapp/cinny/blob/098684973ebb28592158efa43e79741ab27afab9/src/app/utils/room.ts#L330-L334
export function trimReplyFromBody(body: string): string {
  const match = body.match(REGEX__REPLY_BODY)
  if (!match) return body

  return body.slice(match[0].length)
}

export function formatReplyPreviewBody(body: string | undefined) {
  return body?.match(REGEX__REPLY_PREVIEW_BODY)?.[1] ?? body
}

export function resolveEventId(eventOrId: MaybeEventOrId) {
  return eventOrId instanceof MatrixEvent ? eventOrId.getId() : eventOrId
}

type MembershipEventContent = Prettify<
  | MembershipEventBan
  | MembershipEventInvite
  | MembershipEventKnock
  | MembershipEventDisplayName
  | MembershipEventUnban
  | MembershipEventKick
  | MembershipEventUnknown
  | MembershipEventAvatar
  | MembershipEventLeave
  | MembershipEventJoin
>

interface MembershipEventBan {
  type: 'ban'
  data: {
    bannedId: string
    bannedName: string
    bannerId: string
    bannerName: string
  }
}

interface MembershipEventUnban {
  type: 'unban'
  data: {
    unbannedId: string
    unbannedName: string
    unbannerId: string
    unbannerName: string
  }
}

interface MembershipEventKick {
  type: 'kick'
  data: {
    kickedId: string
    kickedName: string
    kickerId: string
    kickerName: string
  }
}

interface MembershipEventDisplayName {
  type: 'displayName'
  data:
    | {
        type: 'changed'
        to: string
        from: string | undefined
        id: string
      }
    | {
        type: 'removed'
        from: string
        id: string
        name: string
      }
}

interface MembershipEventAvatar {
  type: 'avatar'
  data:
    | {
        type: 'changed'
        to: string
        from: string | undefined
        id: string
        name: string
      }
    | {
        type: 'removed'
        from: string
        id: string
        name: string
      }
}

interface MembershipEventLeave {
  type: 'leave'
  data: {
    id: string
    name: string
  }
}

interface MembershipEventJoin {
  type: 'join'
  data: {
    id: string
    name: string
  }
}

interface MembershipEventInvite {
  type: 'invite'
  data: {
    invitedId: string
    invitedName: string
    inviterId: string
    inviterName: string
  }
}

interface MembershipEventKnock {
  type: 'knock'
  data: {
    id: string
    name: string
  }
}

interface MembershipEventUnknown {
  type: 'unknown'
}

export function parseMembershipEvent(event: MatrixEvent): MembershipEventContent {
  const content = event.getContent<RoomMemberEventContent>()
  const prev = event.getPrevContent() as RoomMemberEventContent | undefined

  const sender = event.getSender()
  const subject = event.getStateKey()

  if (!sender || !subject) {
    return {
      type: 'unknown',
    }
  }

  const subjectName = content.displayname || getDisplayNameFallback(subject)
  const senderName = getDisplayNameFallback(sender)

  const membership = content.membership
  const prevMembership = prev?.membership

  // membership state transitions take precedence over profile changes
  if (membership !== prevMembership) {
    // ban
    if (membership === KnownMembership.Ban) {
      return {
        data: {
          bannedId: subject,
          bannedName: subjectName,
          bannerId: sender,
          bannerName: senderName,
        },
        type: 'ban',
      }
    }

    // unban (ban -> leave)
    if (membership === KnownMembership.Leave && prevMembership === KnownMembership.Ban) {
      return {
        data: {
          unbannedId: subject,
          unbannedName: subjectName,
          unbannerId: sender,
          unbannerName: senderName,
        },
        type: 'unban',
      }
    }

    // kick (leave where sender !== subject, & not an unban)
    if (membership === KnownMembership.Leave && sender !== subject) {
      return {
        data: {
          kickedId: subject,
          kickedName: subjectName,
          kickerId: sender,
          kickerName: senderName,
        },
        type: 'kick',
      }
    }

    // join
    if (membership === KnownMembership.Join) {
      return {
        data: {
          id: subject,
          name: subjectName,
        },
        type: 'join',
      }
    }

    // leave
    if (membership === KnownMembership.Leave) {
      return {
        data: {
          id: subject,
          name: subjectName,
        },
        type: 'leave',
      }
    }

    // invite
    if (membership === KnownMembership.Invite) {
      return {
        data: {
          invitedId: subject,
          invitedName: subjectName,
          inviterId: sender,
          inviterName: senderName,
        },
        type: 'invite',
      }
    }

    // knock
    if (membership === KnownMembership.Knock) {
      return {
        data: {
          id: sender,
          name: senderName,
        },
        type: 'knock',
      }
    }
  }

  // profile changes (membership stayed the same)
  // null, empty and missing values all mean unset
  if ((content.displayname || undefined) !== (prev?.displayname || undefined)) {
    if (!content.displayname && prev?.displayname) {
      return {
        data: {
          from: prev.displayname,
          id: subject,
          name: subjectName,
          type: 'removed',
        },
        type: 'displayName',
      }
    }

    // display name was added or changed from one value to another
    return {
      data: {
        from: prev?.displayname,
        id: subject,
        to: content.displayname!,
        type: 'changed',
      },
      type: 'displayName',
    }
  }

  // avatar
  if ((content.avatar_url || undefined) !== (prev?.avatar_url || undefined)) {
    if (!content.avatar_url && prev?.avatar_url) {
      return {
        data: {
          from: prev.avatar_url,
          id: subject,
          name: subjectName,
          type: 'removed',
        },
        type: 'avatar',
      }
    }

    // avatar was added or changed from one URL to another

    return {
      data: {
        from: prev?.avatar_url,
        id: subject,
        name: subjectName,
        to: content.avatar_url!,
        type: 'changed',
      },
      type: 'avatar',
    }
  }

  return {
    type: 'unknown',
  }
}

type MembershipKind = MembershipEventContent['type']
const MEMBERSHIP_TOGGLES = {
  avatar: 'profile',
  ban: 'moderation',
  displayName: 'profile',
  invite: 'invitesKnocks',
  join: 'joinsLeaves',
  kick: 'moderation',
  knock: 'invitesKnocks',
  leave: 'joinsLeaves',
  unban: 'moderation',
  unknown: undefined,
} as const satisfies Record<MembershipKind, string | undefined>

export type TimelineToggle =
  | NonNullable<(typeof MEMBERSHIP_TOGGLES)[MembershipKind]>
  | Exclude<SystemMessageEventType, EventType.RoomMember>

function getTimelineToggle(event: MatrixEvent): TimelineToggle | undefined {
  const type = event.getType() as RenderableEventType

  switch (type) {
    case EventType.RoomMember:
      return MEMBERSHIP_TOGGLES[parseMembershipEvent(event).type]
    case EventType.RoomMessage:
    case EventType.RoomMessageEncrypted:
    case EventType.Sticker:
      return undefined
    default:
      return type
  }
}

interface MessageRenderPayload {
  icon?: string
  message: string
  unknown?: true
}

const systemMessageBuilders: {
  [K in SystemMessageEventType]: (event: MatrixEvent, t: Translate) => MessageRenderPayload
} = {
  [EventType.RoomMember]: (event, t) => {
    const parsed = parseMembershipEvent(event)
    if (parsed.type === 'ban') {
      return {
        icon: ICON__BAN,
        message: t('system.banned', { by: mdBold(parsed.data.bannerName), user: mdBold(parsed.data.bannedName) }),
      }
    }

    if (parsed.type === 'unban') {
      return {
        icon: ICON__UNBAN,
        message: t('system.unbanned', { by: mdBold(parsed.data.unbannerName), user: mdBold(parsed.data.unbannedName) }),
      }
    }

    if (parsed.type === 'kick') {
      return {
        icon: ICON__KICK,
        message: t('system.kicked', { by: mdBold(parsed.data.kickerName), user: mdBold(parsed.data.kickedName) }),
      }
    }

    if (parsed.type === 'displayName') {
      if (parsed.data.type === 'changed') {
        return {
          icon: ICON__DISPLAY_NAME,
          message: t('system.display_name_changed', { user: mdBold(parsed.data.to) }),
        }
      }

      if (parsed.data.type === 'removed') {
        return {
          icon: ICON__DISPLAY_NAME_REMOVED,
          message: t('system.display_name_removed', { user: mdBold(parsed.data.name) }),
        }
      }
    }

    if (parsed.type === 'avatar') {
      if (parsed.data.type === 'changed') {
        return {
          icon: ICON__AVATAR,
          message: t('system.avatar_changed', { user: mdBold(parsed.data.name) }),
        }
      }

      if (parsed.data.type === 'removed') {
        return {
          icon: ICON__AVATAR_REMOVED,
          message: t('system.avatar_removed', { user: mdBold(parsed.data.name) }),
        }
      }
    }

    if (parsed.type === 'leave') {
      return {
        icon: ICON__LEAVE,
        message: t('system.left', { user: mdBold(parsed.data.name) }),
      }
    }

    if (parsed.type === 'join') {
      return {
        icon: ICON__JOIN,
        message: t('system.joined', { user: mdBold(parsed.data.name) }),
      }
    }

    if (parsed.type === 'invite') {
      return {
        icon: ICON__INVITE,
        message: t('system.invited', { by: mdBold(parsed.data.inviterName), user: mdBold(parsed.data.invitedName) }),
      }
    }

    if (parsed.type === 'knock') {
      return {
        icon: ICON__KNOCK,
        message: t('system.knocked', { user: mdBold(parsed.data.name) }),
      }
    }

    return {
      icon: ICON__UNKNOWN,
      message: t('system.unknown_membership'),
      unknown: true,
    }
  },
  [EventType.RoomCanonicalAlias]: (event, t) => {
    const { alias } = event.getContent<RoomCanonicalAliasEventContent>()
    const { alias: prevAlias } = event.getPrevContent() as RoomCanonicalAliasEventContent

    // the same event also carries alt_aliases
    if ((alias || undefined) === (prevAlias || undefined)) {
      return {
        icon: ICON__CANONICAL_ALIAS,
        message: t('system.alt_aliases_updated'),
      }
    }

    return {
      icon: alias ? ICON__CANONICAL_ALIAS : ICON__CANONICAL_ALIAS_REMOVED,
      message: alias ? t('system.alias_changed', { alias: mdBold(alias) }) : t('system.alias_removed'),
    }
  },
  [EventType.RoomName]: (event, t) => {
    const { name } = event.getContent<RoomNameEventContent>()
    return {
      icon: name ? ICON__ROOM_NAME : ICON__ROOM_NAME_REMOVED,
      message: name ? t('system.name_changed', { name: mdBold(name) }) : t('system.name_removed'),
    }
  },
  [EventType.RoomAvatar]: (event, t) => {
    const { url } = event.getContent<RoomAvatarEventContent>()
    return {
      icon: url ? ICON__AVATAR : ICON__AVATAR_REMOVED,
      message: url ? t('system.room_avatar_changed') : t('system.room_avatar_removed'),
    }
  },
  [EventType.RoomEncryption]: (_, t) => ({
    icon: ICON__ENCRYPTED,
    message: t('system.encryption_enabled'),
  }),
  [EventType.RoomGuestAccess]: (event, t) => {
    const { guest_access } = event.getContent<RoomGuestAccessEventContent>()
    return {
      icon: guest_access === GuestAccess.CanJoin ? ICON__ROOM_GUEST_ACCESS : ICON__ROOM_GUEST_ACCESS_FORBIDDEN,
      message: guest_access === GuestAccess.CanJoin ? t('system.guests_allowed') : t('system.guests_forbidden'),
    }
  },
  [CustomEventType.PoniesRoomEmotes]: (event, t) => {
    const { images, pack } = event.getContent<RoomEmotesEventContent>()
    const prev = event.getPrevContent() as RoomEmotesEventContent
    const existed = Object.keys(prev).length > 0
    const deleted = images === undefined && pack === undefined
    const packName = (deleted ? prev.pack : pack)?.display_name ?? event.getStateKey()

    const messages = {
      created: () =>
        packName ? t('system.image_pack_created_named', { name: mdBold(packName) }) : t('system.image_pack_created'),
      deleted: () =>
        packName ? t('system.image_pack_deleted_named', { name: mdBold(packName) }) : t('system.image_pack_deleted'),
      updated: () =>
        packName ? t('system.image_pack_updated_named', { name: mdBold(packName) }) : t('system.image_pack_updated'),
    }
    return {
      icon: deleted ? ICON__IMAGE_PACK_DELETED : ICON__IMAGE_PACK,
      message: messages[deleted ? 'deleted' : existed ? 'updated' : 'created'](),
    }
  },
  [EventType.RoomJoinRules]: (event, t) => {
    const { join_rule } = event.getContent<RoomJoinRulesEventContent>()
    return {
      icon: ICON__JOIN,
      message: join_rule ? t('system.join_rule_set', { rule: mdBold(join_rule) }) : t('system.join_rule_changed'),
    }
  },
  [EventType.RoomTopic]: (event, t) => {
    const { topic } = event.getContent<RoomTopicEventContent>()
    return {
      icon: topic ? ICON__ROOM_TOPIC : ICON__ROOM_TOPIC_REMOVED,
      message: topic ? t('system.topic_updated') : t('system.topic_removed'),
    }
  },
}

export function resolveSystemMessage(event: MatrixEvent, t: Translate): MessageRenderPayload {
  assert(isEventRenderable(event), 'attempted to resolve system message of unrenderable event type')

  const type = event.getType() as SystemMessageEventType
  return systemMessageBuilders[type](event, t)
}

export function isEventRenderable(event: MatrixEvent) {
  return MATRIX__RENDERABLE_EVENT_TYPES.includes(event.getType() as any)
}

export function isEventShown(event: MatrixEvent, toggles: Record<TimelineToggle, boolean>) {
  if (!isEventRenderable(event)) return false
  const key = getTimelineToggle(event)
  return !key || toggles[key]
}

const MEMBER_TOGGLES = ['invitesKnocks', 'joinsLeaves', 'moderation', 'profile'] as const satisfies TimelineToggle[]
export function getTimelineTypes(toggles: Record<TimelineToggle, boolean>) {
  return [
    EventType.RoomMessage,
    EventType.RoomMessageEncrypted,
    EventType.Reaction,
    EventType.Sticker,
    ...(MEMBER_TOGGLES.some(k => toggles[k]) ? [EventType.RoomMember] : []),
    ...objectKeys(toggles).filter(
      k => toggles[k] && /* skip already-processed member toggles */ !MEMBER_TOGGLES.includes(k as any),
    ),
  ].toSorted()
}

// sdk only searches events in unfiltered timeline. patch the function to search filtered timelines as well
function patchFindEventById(room: Room) {
  if (Object.hasOwn(room, 'findEventById')) return

  const findEventById = room.findEventById.bind(room)
  room.findEventById = id =>
    findEventById(id) ??
    room
      .getTimelineSets()
      .values()
      .map(s => s.findEventById(id))
      .find(Boolean)
}

// sdk drops the pagination token of pages without matching events. this is a bug. patch the function to set
// the token if the page has no matching events
function patchAddEventsToTimeline(set: EventTimelineSet, filter: Filter) {
  if (Object.hasOwn(set, 'addEventsToTimeline')) return

  const { addEventsToTimeline } = set
  set.addEventsToTimeline = (events, toStart, addToState, timeline, token) => {
    addEventsToTimeline.call(set, events, toStart, addToState, timeline, token)
    if (token && !filter.filterRoomTimeline(events).length)
      timeline.setPaginationToken(token, toStart ? Direction.Backward : Direction.Forward)
  }
}

export function getTimelineSet(room: Room, types: string[]) {
  patchFindEventById(room)

  const filter = Filter.fromJson(room.client.getUserId(), `timeline-set:${types.join(',')}`, {
    room: {
      timeline: { types },
    },
  })
  const set = room.getOrCreateFilteredTimelineSet(filter)
  patchAddEventsToTimeline(set, filter)
  return set
}
