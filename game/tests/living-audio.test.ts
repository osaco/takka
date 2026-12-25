import {describe,expect,it} from 'vitest'
import {statSync} from 'node:fs'
import {lessons} from '../src/lessons'
import {empty,parseBackup} from '../src/store'
import {VOICED_STORY_LESSONS,storyVoiceId,consequenceVoiceId,musicLevel} from '../src/audio-director'

describe('local voiced stories',()=>{
  it('pairs each foundation lesson with a recorded opening and outcome',()=>{
    expect(new Set(VOICED_STORY_LESSONS)).toEqual(new Set(lessons.map(l=>l.id)))
    for(const {id} of lessons){
      for(const clip of [storyVoiceId(id),consequenceVoiceId(id)]){
        expect(statSync(new URL('../public/audio/voice/'+clip+'.mp3',import.meta.url)).size).toBeGreaterThan(0)
      }
    }
    expect(storyVoiceId('ps-g01-math-t1-s01-l01')).toBeNull()
  })
  it('accepts older saves and rejects out-of-range music settings',()=>{
    const save=empty()
    delete save.settings.music
    expect(musicLevel(parseBackup(JSON.stringify(save),lessons).settings)).toBe(.35)
    save.settings.music=0
    expect(musicLevel(parseBackup(JSON.stringify(save),lessons).settings)).toBe(0)
    save.settings.music=2
    expect(()=>parseBackup(JSON.stringify(save),lessons)).toThrow()
  })
  it('includes all 10 recorded Mowja house voice clips on disk',()=>{
    const clips=[
      'mowja-welcome-home','mowja-eat-yum','mowja-eat-happy',
      'mowja-tickle-1','mowja-tickle-2','mowja-bath-splash',
      'mowja-bath-clean','mowja-sleep-yawn','mowja-wake-up','mowja-decor-love',
    ]
    for(const clip of clips){
      expect(statSync(new URL('../public/audio/voice/'+clip+'.mp3',import.meta.url)).size).toBeGreaterThan(1000)
    }
  })
  it('includes Mowja room music loop and all 10 stage cutscene voice clips',()=>{
    expect(statSync(new URL('../public/audio/music/room-loop.mp3',import.meta.url)).size).toBeGreaterThan(10000)
    for(let i=0;i<10;i++){
      expect(statSync(new URL(`../public/audio/voice/cutscene-stage-${i}.mp3`,import.meta.url)).size).toBeGreaterThan(1000)
    }
  })
  it('includes minigames music loop and 6 companion character voice clips',()=>{
    expect(statSync(new URL('../public/audio/music/minigames-loop.mp3',import.meta.url)).size).toBeGreaterThan(10000)
    const clips=[
      'companion-addoud-hi','companion-addoud-win',
      'companion-nuqta-hi','companion-nuqta-win',
      'companion-aamer-hi','companion-aamer-win',
    ]
    for(const clip of clips){
      expect(statSync(new URL('../public/audio/voice/'+clip+'.mp3',import.meta.url)).size).toBeGreaterThan(1000)
    }
  })
})
