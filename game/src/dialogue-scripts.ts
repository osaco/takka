import type { DialogueChain, DialoguePointId } from './dialogue-engine'
import { resolveDialogueChain } from './dialogue-engine'

/**
 * Priority-ordered fallback dialogue chains for all companion interaction points.
 * Data only — zero UI layout, CSS classes, or audio triggers live here.
 */
export const DIALOGUE_CHAINS: Readonly<Record<DialoguePointId, DialogueChain>> = {
  'home.greeting': {
    pointId: 'home.greeting',
    choices: [
      {
        id: 'stories',
        locKey: 'DLG_CHOICE_STORIES',
        setTags: ['choice:focus_stories'],
        clearTags: ['choice:focus_puzzles'],
      },
      {
        id: 'puzzles',
        locKey: 'DLG_CHOICE_PUZZLES',
        setTags: ['choice:focus_puzzles'],
        clearTags: ['choice:focus_stories'],
      },
    ],
    variants: [
      { id: 'all-lit', locKey: 'DLG_HOME_ALL_LIT', speaker: 'mowja', mood: 'celebrating', condition: 'has(valley:all_lit)' },
      { id: 'active-lesson', locKey: 'DLG_HOME_ACTIVE_LESSON', speaker: 'mowja', mood: 'pointing', condition: 'has(state:has_active_lesson)' },
      { id: 'due-reviews', locKey: 'DLG_HOME_DUE_REVIEWS', speaker: 'nuqta', mood: 'explaining', condition: 'has(state:due_reviews)' },
      { id: 'garden-lit', locKey: 'DLG_HOME_GARDEN_LIT', speaker: 'mowja', mood: 'happy', condition: 'has(chapter:garden_lit) AND NOT has(valley:all_lit)' },
      { id: 'library-lit', locKey: 'DLG_HOME_LIBRARY_LIT', speaker: 'nuqta', mood: 'celebrating', condition: 'has(chapter:library_lit) AND NOT has(chapter:garden_lit)' },
      { id: 'bridge-lit', locKey: 'DLG_HOME_BRIDGE_LIT', speaker: 'addoud', mood: 'celebrating', condition: 'has(chapter:bridge_lit) AND NOT has(chapter:library_lit)' },
      { id: 'focus-stories', locKey: 'DLG_HOME_FOCUS_STORIES', speaker: 'mowja', mood: 'dialogue', condition: 'has(choice:focus_stories) AND has(state:returning_player)' },
      { id: 'focus-puzzles', locKey: 'DLG_HOME_FOCUS_PUZZLES', speaker: 'addoud', mood: 'thinking', condition: 'has(choice:focus_puzzles) AND has(state:returning_player)' },
      { id: 'returning', locKey: 'DLG_HOME_RETURNING', speaker: 'mowja', mood: 'happy', condition: 'has(state:returning_player)' },
      { id: 'first-visit', locKey: 'DLG_HOME_FIRST_VISIT', speaker: 'mowja', mood: 'dialogue', condition: 'has(state:first_visit)' },
      { id: 'default', locKey: 'DLG_HOME_DEFAULT', speaker: 'mowja', mood: 'idle', condition: '' },
    ],
  },

  'map.arrival': {
    pointId: 'map.arrival',
    variants: [
      { id: 'cleared', locKey: 'DLG_MAP_STAGE_CLEARED', speaker: 'mowja', mood: 'celebrating', condition: 'has(stage:cleared)' },
      { id: 'locked', locKey: 'DLG_MAP_STAGE_LOCKED', speaker: 'addoud', mood: 'thinking', condition: 'has(stage:locked)' },
      { id: 'ch1', locKey: 'DLG_MAP_CHAPTER_1', speaker: 'addoud', mood: 'pointing', condition: 'has(stage:chapter_1)' },
      { id: 'ch2', locKey: 'DLG_MAP_CHAPTER_2', speaker: 'nuqta', mood: 'explaining', condition: 'has(stage:chapter_2)' },
      { id: 'ch3', locKey: 'DLG_MAP_CHAPTER_3', speaker: 'mowja', mood: 'walk', condition: 'has(stage:chapter_3)' },
      { id: 'default', locKey: 'DLG_MAP_DEFAULT', speaker: 'mowja', mood: 'pointing', condition: '' },
    ],
  },

  'play.bark': {
    pointId: 'play.bark',
    variants: [
      { id: 'comeback', locKey: 'DLG_PLAY_COMEBACK', speaker: 'mowja', mood: 'celebrating', condition: 'has(state:comeback)' },
      { id: 'streak-hot', locKey: 'DLG_PLAY_STREAK_HOT', speaker: 'addoud', mood: 'celebrating', condition: 'has(state:streak_hot)' },
      { id: 'remediate', locKey: 'DLG_PLAY_REMEDIATE', speaker: 'mowja', mood: 'encouraging', condition: 'has(role:remediate)' },
      { id: 'apply', locKey: 'DLG_PLAY_APPLY', speaker: 'mowja', mood: 'pointing', condition: 'has(role:apply)' },
      { id: 'model', locKey: 'DLG_PLAY_MODEL', speaker: 'addoud', mood: 'explaining', condition: 'has(role:model) OR has(role:introduce)' },
      { id: 'guided', locKey: 'DLG_PLAY_GUIDED', speaker: 'nuqta', mood: 'listening', condition: 'has(role:guided)' },
      { id: 'transfer', locKey: 'DLG_PLAY_TRANSFER', speaker: 'mowja', mood: 'curious', condition: 'has(role:transfer)' },
      { id: 'review', locKey: 'DLG_PLAY_REVIEW', speaker: 'addoud', mood: 'pointing', condition: 'has(role:review)' },
      { id: 'mastered', locKey: 'DLG_PLAY_MASTERED', speaker: 'mowja', mood: 'happy', condition: 'has(state:lesson_mastered)' },
      { id: 'default', locKey: 'DLG_PLAY_DEFAULT', speaker: 'mowja', mood: 'listening', condition: '' },
    ],
  },

  'play.consolation': {
    pointId: 'play.consolation',
    variants: [
      { id: 'comeback', locKey: 'DLG_CONSOLATION_COMEBACK', speaker: 'mowja', mood: 'encouraging', condition: 'has(state:comeback) OR has(state:returning_player)' },
      { id: 'default', locKey: 'DLG_CONSOLATION_DEFAULT', speaker: 'mowja', mood: 'encouraging', condition: '' },
    ],
  },

  'room.greeting': {
    pointId: 'room.greeting',
    variants: [
      { id: 'goals-done', locKey: 'DLG_ROOM_GOALS_DONE', speaker: 'mowja', mood: 'celebrating', condition: 'has(care:goals_done)' },
      { id: 'kitchen-full', locKey: 'DLG_ROOM_KITCHEN_FULL', speaker: 'mowja', mood: 'happy', condition: 'has(room:kitchen) AND has(care:fed_full)' },
      { id: 'kitchen-hungry', locKey: 'DLG_ROOM_KITCHEN_HUNGRY', speaker: 'mowja', mood: 'curious', condition: 'has(room:kitchen)' },
      { id: 'bath', locKey: 'DLG_ROOM_BATH', speaker: 'mowja', mood: 'happy', condition: 'has(room:bath)' },
      { id: 'bedroom-sleepy', locKey: 'DLG_ROOM_BEDROOM_SLEEPY', speaker: 'mowja', mood: 'sleepy', condition: 'has(room:bedroom) AND has(care:sleepy)' },
      { id: 'bedroom', locKey: 'DLG_ROOM_BEDROOM', speaker: 'mowja', mood: 'sleepy', condition: 'has(room:bedroom)' },
      { id: 'bridge-lit', locKey: 'DLG_ROOM_BRIDGE_LIT', speaker: 'mowja', mood: 'happy', condition: 'has(room:living) AND has(chapter:bridge_lit) AND has(care:happy)' },
      { id: 'happy', locKey: 'DLG_ROOM_HAPPY', speaker: 'mowja', mood: 'happy', condition: 'has(care:happy)' },
      { id: 'default', locKey: 'DLG_ROOM_DEFAULT', speaker: 'mowja', mood: 'idle', condition: '' },
    ],
  },
}

export function resolveDialogue(
  pointId: DialoguePointId,
  tags: ReadonlySet<string>,
  params: Readonly<Record<string, string | number>> = {},
) {
  return resolveDialogueChain(DIALOGUE_CHAINS, pointId, tags, params)
}
