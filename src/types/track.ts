import type { components } from './openapi'

type Schemas = components['schemas']

export type Track = Schemas['Track']
export type TrackPet = Schemas['TrackPet']
export type PetGrade = Schemas['PetGrade']
export type TrackEvent = Required<Pick<Schemas['Event'], 'trackId' | 'type' | 'startSec' | 'endSec'>>
