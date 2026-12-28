// usePalette() (TASK-A01): the colours of the episode's look, named by ROLE. The old looks get exactly today's values (COLORS), `white` gets the WHITE table.
// `night` (TASK-A03) = the old dark values with its own Claude, failure and surface colours. A component that draws for the course reads its colours here and never from
// COLORS, and it never asks which look it is in: what differs is a role in this table. The build guard reads the lists at the end of this file.
import React, { createContext, useContext } from 'react';
import { useLook, type Look } from './look';
import { COLORS, NAVY, NIGHT, NIGHT_CODE, WHITE, WHITE_CODE } from './tokens';

export type Palette = {
  white: boolean;
  /** stage colours, lightest to darkest */
  bg: readonly [string, string, string];
  ink: string; ink2: string; ink3: string;
  /** what is active now (fills, lines, underlines) */
  active: string;
  /** the same as text */
  activeText: string; activeHi: string;
  /** soft fill of an active thing */
  activeSoft: string;
  /** outlines of things that are just there */
  structure: string;
  ok: string; fail: string;
  surface: string; surface2: string; shadow: string;
  /** neutral chip fill */
  soft: string;
  /** the user's own chat messages */
  user: string;
  /** Claude and nothing else: edge, line and bar · small text · fill of its replies · fill of its box · text on that box */
  claude: string; claudeText: string; claudeSoft: string; claudeFill: string; onClaude: string;
  /** syntax colours of the code panel */
  code: Record<'keyword' | 'string' | 'comment' | 'rest', string>;
  /** the finished tick of a checklist */
  tick: string;
  /** a memory tag without an accent word has no underline */
  plainTag: boolean;
  /** a StepList is centred on the page */
  centredList: boolean;
};

const DARK: Palette = {
  white: false, bg: COLORS.bg, ink: COLORS.ink, ink2: COLORS.ink2, ink3: COLORS.ink3, active: COLORS.teal, activeText: COLORS.teal, activeHi: COLORS.tealHi, activeSoft: '#0f4a47',
  structure: COLORS.blueSoft, ok: COLORS.tealHi, fail: COLORS.coral, surface: COLORS.surface, surface2: COLORS.surface2, shadow: COLORS.shadow, soft: COLORS.surface2,
  claude: COLORS.teal, claudeText: COLORS.teal, claudeSoft: '#0f4a47', claudeFill: COLORS.teal, onClaude: COLORS.bg[0], code: NIGHT_CODE,
  user: '#0f4a47', tick: COLORS.teal, plainTag: false, centredList: false,
};
const NIGHTLY: Palette = {
  ...DARK, activeSoft: NIGHT.activeSoft, fail: NIGHT.fail, surface: NIGHT.surface, surface2: NIGHT.surface, soft: NIGHT.soft,
  claude: NIGHT.claude, claudeText: NIGHT.claudeText, claudeSoft: NIGHT.claudeSoft, claudeFill: NIGHT.claudeSoft, onClaude: COLORS.ink,
  user: NIGHT.activeSoft, tick: COLORS.tealHi, plainTag: true, centredList: true,
};
const LIGHT: Palette = {
  white: true, bg: [WHITE.bg, WHITE.bg, WHITE.bg], ink: WHITE.ink, ink2: WHITE.ink2, ink3: WHITE.ink2, active: WHITE.orange, activeText: WHITE.orangeText, activeHi: WHITE.orangeText, activeSoft: WHITE.orangeSoft,
  structure: WHITE.line, ok: WHITE.ok, fail: WHITE.fail, surface: WHITE.bg, surface2: WHITE.bg, shadow: WHITE.ink, soft: WHITE.soft,
  claude: WHITE.orange, claudeText: WHITE.orangeText, claudeSoft: WHITE.orangeSoft, claudeFill: WHITE.orange, onClaude: WHITE.bg, code: WHITE_CODE,
  user: WHITE.soft, tick: WHITE.ok, plainTag: true, centredList: true,
};
export const paletteOf = (look: Look): Palette => (look === 'white' ? LIGHT : look === 'night' ? NIGHTLY : DARK);
/** `stage: navy` (TASK-039): the crisp roles in EP06's colours; the chapter label takes the chapter's hue. Cards, lists, tags and chips read it through usePalette(). */
export const navyPalette = (hue: string): Palette => ({
  ...DARK, bg: NAVY.bg, ink: NAVY.ink, ink2: NAVY.ink2, ink3: NAVY.ink3, active: NAVY.ok, activeText: hue, activeHi: NAVY.ok, activeSoft: '#12324a', structure: NAVY.blue, ok: NAVY.ok, fail: NAVY.fail,
  surface: NAVY.surface, surface2: NAVY.surface2, shadow: '#010308', soft: NAVY.surface2, tick: NAVY.ok,
});
/** set by a stage that brings its own colours; without it the episode's look decides, as always */
const StagePalette = createContext<Palette | undefined>(undefined);
export const StagePaletteProvider: React.FC<{ value: Palette; children?: React.ReactNode }> = ({ value, children }) => React.createElement(StagePalette.Provider, { value }, children);
export const usePalette = (): Palette => { const own = useContext(StagePalette), look = useLook(); return own ?? paletteOf(look); };

/** custom components that have a white look. The build stops a `look: white` episode that uses anything else: it must never render teal on white. */
export const WHITE_READY: ReadonlySet<string> = new Set(['StepList', 'FlipCards', 'CompareTable', 'CodePanel', 'FolderStory', 'ReplyCards', 'ExamCard', 'LessonCard', 'ChatWindow', 'CarStory', 'RoadMap', 'NextToken', 'BarList', 'FactCard', 'LibraryStory', 'TelegraphOffice', 'TokenSplit', 'BillStory', 'DeskStory', 'PileChat', 'WindowBar', 'WindowLanes', 'RoutePlan', 'ScratchPaper', 'PaperPiles', 'EffortDial', 'BudgetBar', 'EffortStairs', 'VehicleStreet', 'VehicleFleet', 'PriceBars', 'ThreeCorners', 'RuleGate', 'TwoStarts', 'ModelTest', 'PromptBill', 'GradeDesk', 'CacheCoins', 'PromptMatch', 'CacheClock', 'UsageMeter', 'BatchTray', 'BatchMatch', 'HotelChat', 'FrontDesk', 'TurnLoop', 'WholeReply', 'SharedFolder', 'PageStacks', 'PageTrain', 'StreamChat', 'MatchRadio', 'TwoScreens', 'EventLine', 'TaxiRide', 'ContractStory', 'TwoLimits', 'PhotoApp', 'MosaicFloor', 'PictureTiles', 'ShrinkPicture', 'ReadTogether', 'ThreeRoads', 'PageLayers', 'CoatCheck', 'BakeryDoor', 'ErrorBaskets', 'LimitBuckets', 'DoorCrowd', 'RetryTimes', 'SdkCourier', 'MonthlyCap', 'OutageDay', 'ShopRefund', 'BankCounter', 'WhoDoes', 'OneInThousand', 'ResultLoop', 'ReceiptProof', 'KeyLeak', 'HouseKey', 'PhotoAlbum', 'ChangeLock', 'ThreeBoxes', 'KeySources', 'CiRobot', 'RobotPass', 'CalmFriday', 'CakeOrder', 'StoryInHead', 'FirstDay', 'TwoPrompts', 'ReasonLight', 'CakeWish', 'MixedPapers', 'LongFirst', 'CakeParty', 'ClinicSort', 'RipeApples', 'ToneFog', 'ExamplePull', 'LoudQuiet', 'FourCorners', 'TagWrap', 'InvoiceBelt', 'LetterOrForm', 'PoliteRuns', 'SchemaForm', 'EmptyBox', 'ShapeTruth', 'TotalCheck', 'KitchenPlan', 'ShiftNote', 'ChatFold', 'KeepList', 'WallBoard', 'TwoBoards', 'ClearAway', 'FreshStart', 'DogOffice', 'TwoGuides', 'FitWords', 'WayOut', 'QuotesFirst', 'CiteThreads', 'CiteLimits', 'WasherHelp', 'ThinCookbook', 'LibraryTrip', 'TwoWays', 'PageLine', 'WhenSearch', 'MeaningMap', 'CutPiece', 'HelpLine', 'ToolBelt', 'ReplySplit', 'LoopRing', 'ShoeWait', 'SwitchHouse', 'ToolWall', 'LabelMaker', 'FrontNames', 'OneTrip', 'AnswerDesk', 'TenQuestions', 'HotelMixup', 'AppWeb', 'PlugHouse', 'NamedPlug', 'ThreePins', 'TwoPlaces', 'StrangeBox', 'RightsGate', 'SwitchCrowd', 'NewCook', 'MondayReports', 'RecipeGap', 'ReadAloud', 'SkillShelf', 'ThreeSigns', 'OnePage', 'MountainWays', 'LongWalk', 'RailsLaid', 'CodeRoute', 'RouteSigns', 'CarpetBump', 'NewsOffice', 'DeskChain', 'LetterSort', 'SameTime', 'ChiefDesk', 'EditorLoop', 'PromptCut', 'DeskCode', 'PressRoom', 'HelperHotels', 'ShoppingNote', 'OwnDesk', 'BetterNote', 'CleanDesk', 'ThreeErrands', 'HelperCode', 'SaltTrip', 'WhenToSend', 'SeaHotel', 'LoopPile', 'VanSummer', 'VanNames', 'CamperInside', 'PileToCamper', 'CamperCode', 'ThreeRides', 'CamperSea', 'SadLetter', 'TwoCrossings', 'SignOrGate', 'StoryScale', 'HookCheck', 'HookHang', 'HookPosts', 'SideWay', 'GiftGate', 'LateShift', 'LighthouseStory', 'LogbookNames', 'LogbookPages', 'PageAsk', 'MemoryCode', 'StrangerInk', 'FolderFence', 'LastBeam', 'RoomsFree', 'ParcelMap', 'TraceNames', 'TraceLens', 'TraceCode', 'TraceLock', 'TraceClimb', 'TraceSigns', 'LastWindow', 'RulesScroll', 'SitterKitchen', 'SitterNames', 'ScrollCut', 'KeyLists', 'DenyFirst', 'RuleShelves', 'SitterModes', 'CatSeven']);
/** made for the course: they exist in `night` and `white` only */
export const COURSE_ONLY: ReadonlySet<string> = new Set(['CodePanel', 'FolderStory', 'ReplyCards', 'ExamCard', 'LessonCard', 'ChatWindow', 'CarStory', 'RoadMap', 'NextToken', 'BarList', 'FactCard', 'LibraryStory', 'TelegraphOffice', 'TokenSplit', 'BillStory', 'DeskStory', 'PileChat', 'WindowBar', 'WindowLanes', 'RoutePlan', 'ScratchPaper', 'PaperPiles', 'EffortDial', 'BudgetBar', 'EffortStairs', 'VehicleStreet', 'VehicleFleet', 'PriceBars', 'ThreeCorners', 'RuleGate', 'TwoStarts', 'ModelTest', 'PromptBill', 'GradeDesk', 'CacheCoins', 'PromptMatch', 'CacheClock', 'UsageMeter', 'BatchTray', 'BatchMatch', 'HotelChat', 'FrontDesk', 'TurnLoop', 'WholeReply', 'SharedFolder', 'PageStacks', 'PageTrain', 'StreamChat', 'MatchRadio', 'TwoScreens', 'EventLine', 'TaxiRide', 'ContractStory', 'TwoLimits', 'PhotoApp', 'MosaicFloor', 'PictureTiles', 'ShrinkPicture', 'ReadTogether', 'ThreeRoads', 'PageLayers', 'CoatCheck', 'BakeryDoor', 'ErrorBaskets', 'LimitBuckets', 'DoorCrowd', 'RetryTimes', 'SdkCourier', 'MonthlyCap', 'OutageDay', 'ShopRefund', 'BankCounter', 'WhoDoes', 'OneInThousand', 'ResultLoop', 'ReceiptProof', 'KeyLeak', 'HouseKey', 'PhotoAlbum', 'ChangeLock', 'ThreeBoxes', 'KeySources', 'CiRobot', 'RobotPass', 'CalmFriday', 'CakeOrder', 'StoryInHead', 'FirstDay', 'TwoPrompts', 'ReasonLight', 'CakeWish', 'MixedPapers', 'LongFirst', 'CakeParty', 'ClinicSort', 'RipeApples', 'ToneFog', 'ExamplePull', 'LoudQuiet', 'FourCorners', 'TagWrap', 'InvoiceBelt', 'LetterOrForm', 'PoliteRuns', 'SchemaForm', 'EmptyBox', 'ShapeTruth', 'TotalCheck', 'KitchenPlan', 'ShiftNote', 'ChatFold', 'KeepList', 'WallBoard', 'TwoBoards', 'ClearAway', 'FreshStart', 'DogOffice', 'TwoGuides', 'FitWords', 'WayOut', 'QuotesFirst', 'CiteThreads', 'CiteLimits', 'WasherHelp', 'ThinCookbook', 'LibraryTrip', 'TwoWays', 'PageLine', 'WhenSearch', 'MeaningMap', 'CutPiece', 'HelpLine', 'ToolBelt', 'ReplySplit', 'LoopRing', 'ShoeWait', 'SwitchHouse', 'ToolWall', 'LabelMaker', 'FrontNames', 'OneTrip', 'AnswerDesk', 'TenQuestions', 'HotelMixup', 'AppWeb', 'PlugHouse', 'NamedPlug', 'ThreePins', 'TwoPlaces', 'StrangeBox', 'RightsGate', 'SwitchCrowd', 'NewCook', 'MondayReports', 'RecipeGap', 'ReadAloud', 'SkillShelf', 'ThreeSigns', 'OnePage', 'MountainWays', 'LongWalk', 'RailsLaid', 'CodeRoute', 'RouteSigns', 'CarpetBump', 'NewsOffice', 'DeskChain', 'LetterSort', 'SameTime', 'ChiefDesk', 'EditorLoop', 'PromptCut', 'DeskCode', 'PressRoom', 'HelperHotels', 'ShoppingNote', 'OwnDesk', 'BetterNote', 'CleanDesk', 'ThreeErrands', 'HelperCode', 'SaltTrip', 'WhenToSend', 'SeaHotel', 'LoopPile', 'VanSummer', 'VanNames', 'CamperInside', 'PileToCamper', 'CamperCode', 'ThreeRides', 'CamperSea', 'SadLetter', 'TwoCrossings', 'SignOrGate', 'StoryScale', 'HookCheck', 'HookHang', 'HookPosts', 'SideWay', 'GiftGate', 'LateShift', 'LighthouseStory', 'LogbookNames', 'LogbookPages', 'PageAsk', 'MemoryCode', 'StrangerInk', 'FolderFence', 'LastBeam', 'RoomsFree', 'ParcelMap', 'TraceNames', 'TraceLens', 'TraceCode', 'TraceLock', 'TraceClimb', 'TraceSigns', 'LastWindow', 'RulesScroll', 'SitterKitchen', 'SitterNames', 'ScrollCut', 'KeyLists', 'DenyFirst', 'RuleShelves', 'SitterModes', 'CatSeven']);
/** these draw a failure with COLORS.coral directly. In `night` coral would look like Claude's orange, so the build stops until the component takes `fail` from the palette;
 *  then its name leaves this list (test/taskA03.test.ts compares the list with the source files). */
export const CORAL_FAILURE: ReadonlySet<string> = new Set(['CacheFlow', 'CountOff', 'DrawerStory', 'FridgeStory', 'HashRing', 'HashZones', 'NetworkGraph', 'NotebookStory', 'ReplicaFlow', 'ShardFlow']);
