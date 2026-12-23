// Registry for `type: custom` scenes (TASK-008 escape hatch): name → kit component. Components live HERE, in packages/kit
// (props-driven, tested) — never in an episode folder.
import type React from 'react';
import { CacheFlow, timeline as cacheFlowTimeline } from './CacheFlow';
import { CompareTable, timeline as compareTableTimeline } from './CompareTable';
import { CountOff, timeline as countOffTimeline } from './CountOff';
import { DrawerStory, timeline as drawerStoryTimeline } from './DrawerStory';
import { FridgeStory, timeline as fridgeStoryTimeline } from './FridgeStory';
import { HashClock, timeline as hashClockTimeline } from './HashClock';
import { FlipCards, timeline as flipCardsTimeline } from './FlipCards';
import { HashRing, timeline as hashRingTimeline } from './HashRing';
import { HashZones } from './HashZones';
import { timeline as hashRoadTimeline } from './HashRoad';
import { timeline as hashZonesTimeline } from './HashZones';
import { NotebookStory, timeline as notebookStoryTimeline } from './NotebookStory';
import { Outro, timeline as outroTimeline } from './Outro';
import { ReplicaFlow, timeline as replicaFlowTimeline } from './ReplicaFlow';
import { ShardFlow, timeline as shardFlowTimeline } from './ShardFlow';
import { StepList, timeline as stepListTimeline } from './StepList';
import { ChatWindow, timeline as chatWindowTimeline } from './ChatWindow';
import { CodePanel, timeline as codePanelTimeline } from './CodePanel';
import { ExamCard, timeline as examCardTimeline } from './ExamCard';
import { FolderStory, timeline as folderStoryTimeline } from './FolderStory';
import { LessonCard, timeline as lessonCardTimeline } from './LessonCard';
import { ReplyCards, timeline as replyCardsTimeline } from './ReplyCards';
import { CarStory, timeline as carStoryTimeline } from './CarStory';
import { RoadMap, timeline as roadMapTimeline } from './RoadMap';
import { NextToken, timeline as nextTokenTimeline } from './NextToken';
import { BarList, timeline as barListTimeline } from './BarList';
import { FactCard, timeline as factCardTimeline } from './FactCard';
import { LibraryStory, timeline as libraryStoryTimeline } from './LibraryStory';
import { TelegraphOffice, timeline as telegraphOfficeTimeline } from './TelegraphOffice';
import { TokenSplit, timeline as tokenSplitTimeline } from './TokenSplit';
import { BillStory, timeline as billStoryTimeline } from './BillStory';
import { DeskStory, timeline as deskStoryTimeline } from './DeskStory';
import { PileChat, timeline as pileChatTimeline } from './PileChat';
import { WindowBar, timeline as windowBarTimeline } from './WindowBar';
import { WindowLanes, timeline as windowLanesTimeline } from './WindowLanes';
import { RoutePlan, timeline as routePlanTimeline } from './RoutePlan';
import { ScratchPaper, timeline as scratchPaperTimeline } from './ScratchPaper';
import { PaperPiles, timeline as paperPilesTimeline } from './PaperPiles';
import { EffortDial, timeline as effortDialTimeline } from './EffortDial';
import { BudgetBar, timeline as budgetBarTimeline } from './BudgetBar';
import { EffortStairs, timeline as effortStairsTimeline } from './EffortStairs';
import { VehicleStreet, timeline as vehicleStreetTimeline } from './VehicleStreet';
import { VehicleFleet, timeline as vehicleFleetTimeline } from './VehicleFleet';
import { PriceBars, timeline as priceBarsTimeline } from './PriceBars';
import { ThreeCorners, timeline as threeCornersTimeline } from './ThreeCorners';
import { RuleGate, timeline as ruleGateTimeline } from './RuleGate';
import { TwoStarts, timeline as twoStartsTimeline } from './TwoStarts';
import { ModelTest, timeline as modelTestTimeline } from './ModelTest';
import type { CustomTimeline } from './timeline';

export type CustomHold = { at: number; frames: number; cue: 'pause' | 'none' };
export type CustomSceneProps = { sceneFrames: number; props: Record<string, unknown>; holds?: CustomHold[] };
export const CUSTOM_COMPONENTS: Record<string, React.ComponentType<CustomSceneProps>> = { StepList, CompareTable, FlipCards, Outro, HashRing, HashZones, CacheFlow, HashClock, CountOff, FridgeStory, NotebookStory, ReplicaFlow, DrawerStory, ShardFlow, CodePanel, FolderStory, ReplyCards, ExamCard, LessonCard, ChatWindow, CarStory, RoadMap, NextToken, BarList, FactCard, LibraryStory, TelegraphOffice, TokenSplit, BillStory, DeskStory, PileChat, WindowBar, WindowLanes, RoutePlan, ScratchPaper, PaperPiles, EffortDial, BudgetBar, EffortStairs, VehicleStreet, VehicleFleet, PriceBars, ThreeCorners, RuleGate, TwoStarts, ModelTest };

/** TASK-018: activity windows per custom component, read by the empty-stage lint (a new custom component adds its `timeline` here — docs/STORYBOARD-PLAYBOOK.md). */
export const CUSTOM_TIMELINES: Record<string, CustomTimeline> = { StepList: stepListTimeline, CompareTable: compareTableTimeline, FlipCards: flipCardsTimeline, Outro: outroTimeline, HashRing: hashRingTimeline, HashZones: hashZonesTimeline, HashRoad: hashRoadTimeline, CacheFlow: cacheFlowTimeline, HashClock: hashClockTimeline, CountOff: countOffTimeline, FridgeStory: fridgeStoryTimeline, NotebookStory: notebookStoryTimeline, ReplicaFlow: replicaFlowTimeline, DrawerStory: drawerStoryTimeline, ShardFlow: shardFlowTimeline, CodePanel: codePanelTimeline, FolderStory: folderStoryTimeline, ReplyCards: replyCardsTimeline, ExamCard: examCardTimeline, LessonCard: lessonCardTimeline, ChatWindow: chatWindowTimeline, CarStory: carStoryTimeline, RoadMap: roadMapTimeline, NextToken: nextTokenTimeline, BarList: barListTimeline, FactCard: factCardTimeline, LibraryStory: libraryStoryTimeline, TelegraphOffice: telegraphOfficeTimeline, TokenSplit: tokenSplitTimeline, BillStory: billStoryTimeline, DeskStory: deskStoryTimeline, PileChat: pileChatTimeline, WindowBar: windowBarTimeline, WindowLanes: windowLanesTimeline, RoutePlan: routePlanTimeline, ScratchPaper: scratchPaperTimeline, PaperPiles: paperPilesTimeline, EffortDial: effortDialTimeline, BudgetBar: budgetBarTimeline, EffortStairs: effortStairsTimeline, VehicleStreet: vehicleStreetTimeline, VehicleFleet: vehicleFleetTimeline, PriceBars: priceBarsTimeline, ThreeCorners: threeCornersTimeline, RuleGate: ruleGateTimeline, TwoStarts: twoStartsTimeline, ModelTest: modelTestTimeline };
