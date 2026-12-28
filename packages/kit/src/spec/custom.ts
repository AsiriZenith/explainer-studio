// Custom-scene props: anchors (words) → frames, plus the checks that catch a typo before a render does (TASK-010).
import { checkShelves, fridgeProblems, type FridgeStoryProps, type FridgeTag, type Rename } from '../custom/fridgeModel';
import { normTokens } from './anchors';
import { checkRing, type ResolvedWindow } from '../ring';
import { MIN_EVENT_GAP, buildRingModel, type HashRingProps } from '../custom/hashRingModel';
import { buildZones, type ZonesProps } from '../custom/zonesModel';
import { buildCache, eventSpacingProblems, MIN_NOTE_LEN, type CacheFlowProps } from '../custom/cacheModel';
import { checkCache } from '../cache';
import { MIN_CLOCK_EVENT_GAP, buildClock, type HashClockProps } from '../custom/clockModel';
import { checkCountOff, type CountOffProps } from '../custom/countOffModel';
import { notebookProblems, type NotebookStoryProps } from '../custom/notebookModel';
import { buildReplica, replicaProblems, type ReplicaFlowProps } from '../custom/replicaModel';
import { checkDrawers, drawerProblems, type DrawerStoryProps } from '../custom/drawerModel';
import { bandProblems } from '../custom/flowShared';
import { buildShards, shardProblems, type ShardFlowProps } from '../custom/shardModel';
import { gridProblems, gridReach, type ServerGridProps } from '../custom/ServerGrid';
import { pizzaProblems, type PizzaCallProps } from '../custom/pizzaModel';
import { buildServices, serviceProblems, skewAt, type ServiceMapProps } from '../custom/serviceModel';
import { checkServices, secs, type ServiceExpect } from '../services';
import { checkShards, type ShardEvent, type ShardExpect } from '../sharding';
import { checkReplication, type NodeId, type RepEvent, type RepExpect } from '../replication';
import { codeProblems, parseLines, type CodePanelProps } from '../custom/codeModel';
import { replyProblems, type ReplyCardsProps } from '../custom/replyModel';
import { NO_FOLDER, buildFolder, folderProblems, type FolderStoryProps } from '../custom/folderModel';
import { chatProblems, type ChatWindowProps } from '../custom/chatModel';
import { carProblems, type CarStoryProps } from '../custom/carModel';
import { roadProblems, type RoadMapProps } from '../custom/roadModel';
import { barProblems, type BarListProps } from '../custom/barModel';
import { factProblems, type FactCardProps } from '../custom/factModel';
import { libraryProblems, type LibraryStoryProps } from '../custom/libraryModel';
import { officeProblems, type TelegraphOfficeProps } from '../custom/officeModel';
import { splitProblems, type TokenSplitProps } from '../custom/splitModel';
import { billProblems, type BillStoryProps } from '../custom/billModel';
import { deskProblems, type DeskStoryProps } from '../custom/deskModel';
import { pileProblems, type PileChatProps } from '../custom/pileModel';
import { barProblems as windowBarProblems, lanesProblems, type Lane, type WindowBarProps, type WindowLanesProps } from '../custom/windowModel';
import { PLANS, clashVan, routeProblems, type RoutePlanProps } from '../custom/routeModel';
import { scratchProblems, type ScratchPaperProps } from '../custom/scratchModel';
import { budgetProblems, dialProblems, levelNo, pilesProblems, stairsProblems, type BudgetBarProps, type DialProps, type PaperPilesProps, type StairsProps } from '../custom/effortModel';
import { cornersProblems, fleetProblems, gateProblems, priceProblems, startsProblems, streetProblems, testProblems, type CornersProps, type FleetProps, type GateProps, type PriceProps, type StartsProps, type StreetProps, type TestProps, type TestSide } from '../custom/vehicleModel';
import { batchMatchProblems, billProblems as promptBillProblems, clockProblems as cacheClockProblems, coinsProblems, gradeProblems, matchProblems, trayProblems, usageProblems, type BatchMatchProps, type ClockProps, type CoinsProps, type GradeDeskProps, type MatchProps, type PromptBillProps, type TrayProps, type UsageProps } from '../custom/cachingModel';
import { frontDeskProblems, hotelProblems, loopProblems, sharedProblems, stacksProblems, trainProblems, wholeProblems, type FrontDeskProps, type HotelChatProps, type PageStacksProps, type PageTrainProps, type SharedFolderProps, type TurnLoopProps, type WholeReplyProps } from '../custom/hotelModel';
import { eventProblems, matchRadioProblems, screensProblems, streamChatProblems, type EventLineProps, type MatchRadioProps, type StreamChatProps, type TwoScreensProps } from '../custom/radioModel';
import { contractProblems, limitsProblems, taxiProblems, type ContractStoryProps, type RideStop, type TaxiRideProps, type TwoLimitsProps } from '../custom/taxiModel';
import { coatProblems, mosaicProblems, pageProblems, photoProblems, readProblems, roadsProblems, shrinkProblems, tilesProblems, type CoatCheckProps, type MosaicFloorProps, type PageLayersProps, type PhotoAppProps, type PhotoJob, type PictureTilesProps, type ReadTogetherProps, type ShrinkPictureProps, type ThreeRoadsProps } from '../custom/pictureModel';
import { capProblems, codesProblems, courierProblems, crowdProblems, doorProblems, bucketProblems, outageProblems, timesProblems, type BakeryDoorProps, type ErrorBasketsProps, type LimitBucketsProps, type DoorCrowdProps, type RetryTimesProps, type SdkCourierProps, type MonthlyCapProps, type OutageDayProps } from '../custom/doorModel';
import { leakProblems, houseProblems, albumProblems, lockProblems, boxProblems, sourceProblems, ciProblems, passProblems, calmProblems, type KeyLeakProps, type HouseKeyProps, type PhotoAlbumProps, type ChangeLockProps, type ThreeBoxesProps, type KeySourcesProps, type CiRobotProps, type RobotPassProps, type CalmFridayProps } from '../custom/keyModel';
import { orderProblems, headProblems, dayProblems, twoProblems, lightProblems, wishProblems, mixProblems, longProblems, partyProblems, type CakeOrderProps, type StoryInHeadProps, type FirstDayProps, type TwoPromptsProps, type ReasonLightProps, type CakeWishProps, type MixedPapersProps, type LongFirstProps, type CakePartyProps } from '../custom/cakeModel';
import { sortProblems, ripeProblems, fogProblems, pullProblems, loudProblems, cornerProblems, wrapProblems, type ClinicSortProps, type RipeApplesProps, type ToneFogProps, type ExamplePullProps, type LoudQuietProps, type FourCornersProps, type TagWrapProps } from '../custom/exampleModel';
import { beltProblems, letterProblems, runsProblems, schemaProblems, emptyProblems, truthProblems, totalProblems, type InvoiceBeltProps, type LetterOrFormProps, type PoliteRunsProps, type SchemaFormProps, type EmptyBoxProps, type ShapeTruthProps, type TotalCheckProps } from '../custom/formModel';
import { kitchenProblems, shiftProblems, foldProblems, keepProblems, boardProblems, twoBoardsProblems, clearProblems, freshProblems, type KitchenPlanProps, type ShiftNoteProps, type ChatFoldProps, type KeepListProps, type WallBoardProps, type TwoBoardsProps, type ClearAwayProps, type FreshStartProps } from '../custom/sessionModel';
import { dogProblems, guideProblems, fitProblems, wayProblems, quoteProblems, citeProblems, limitProblems, type DogOfficeProps, type TwoGuidesProps, type FitWordsProps, type WayOutProps, type QuotesFirstProps, type CiteThreadsProps, type CiteLimitsProps } from '../custom/groundModel';
import { washerProblems, fanProblems, tripProblems, waysProblems, lineProblems, whenProblems, mapProblems, cutProblems, type WasherHelpProps, type ThinCookbookProps, type LibraryTripProps, type TwoWaysProps, type PageLineProps, type WhenSearchProps, type MeaningMapProps, type CutPieceProps } from '../custom/searchModel';
import { houseSwitchProblems, toolWallProblems, labelProblems, frontProblems, tripProblems2, answerProblems, tenProblems, mixupProblems, type SwitchHouseProps, type ToolWallProps, type LabelMakerProps, type FrontNamesProps, type OneTripProps, type AnswerDeskProps, type TenQuestionsProps, type HotelMixupProps } from '../custom/switchModel';
import { webProblems, plugHouseProblems, namedProblems, pinsProblems, placesProblems, strangeProblems, rightsProblems, wallCrowdProblems, type AppWebProps, type PlugHouseProps, type NamedPlugProps, type ThreePinsProps, type TwoPlacesProps, type StrangeBoxProps, type RightsGateProps, type SwitchCrowdProps } from '../custom/plugModel';
import { cookProblems, mondaysProblems, gapProblems, aloudProblems, shelfProblems, signsProblems, onePageProblems, type NewCookProps, type MondayReportsProps, type RecipeGapProps, type ReadAloudProps, type SkillShelfProps, type ThreeSignsProps, type OnePageProps } from '../custom/cookModel';
import { mountainProblems, walkProblems, laidProblems, codeRouteProblems, rsignProblems, type MountainWaysProps, type LongWalkProps, type RailsLaidProps, type CodeRouteProps, type RouteSignsProps } from '../custom/mountainModel';
import { bumpProblems, officeProblems as newsOfficeProblems, chainProblems, sortProblems as newsSortProblems, sameProblems, chiefProblems, editorProblems, cutProblems as newsCutProblems, dcodeProblems, pressProblems, type CarpetBumpProps, type NewsOfficeProps, type DeskChainProps, type LetterSortProps, type SameTimeProps, type ChiefDeskProps, type EditorLoopProps, type PromptCutProps, type DeskCodeProps, type PressRoomProps } from '../custom/newsModel';
import { hotelsProblems, noteProblems, ownDeskProblems, betterProblems, cleanProblems, errandsProblems, hcodeProblems, saltProblems, whenProblems as whenSendProblems, seaProblems, type HelperHotelsProps, type ShoppingNoteProps, type OwnDeskProps, type BetterNoteProps, type CleanDeskProps, type ThreeErrandsProps, type HelperCodeProps, type SaltTripProps, type WhenToSendProps, type SeaHotelProps } from '../custom/errandModel';
import { loopPileProblems, summerProblems, namesProblems as vanNamesProblems, insideProblems, solveProblems, ccodeProblems, ridesProblems, campProblems, type LoopPileProps, type VanSummerProps, type VanNamesProps, type CamperInsideProps, type PileToCamperProps, type CamperCodeProps, type ThreeRidesProps, type CamperSeaProps } from '../custom/vanModel';
import { sadProblems, crossingsProblems, namesProblems as crossNamesProblems, scaleProblems, checkProblems as hookCheckProblems, hangProblems, postsProblems, sideProblems as sideWayProblems, giftProblems, type SadLetterProps, type TwoCrossingsProps, type SignOrGateProps, type StoryScaleProps, type HookCheckProps, type HookHangProps, type HookPostsProps, type SideWayProps, type GiftGateProps } from '../custom/crossModel';
import { shiftProblems as lightShiftProblems, storyProblems as lightStoryProblems, namedProblems as lightNamedProblems, pagesProblems as lightPagesProblems, askProblems as lightAskProblems, memoryProblems as lightMemoryProblems, inkProblems as lightInkProblems, fenceProblems as lightFenceProblems, fifthProblems as lightFifthProblems, type LateShiftProps, type LighthouseStoryProps, type LogbookNamesProps, type LogbookPagesProps, type PageAskProps, type MemoryCodeProps, type StrangerInkProps, type FolderFenceProps, type LastBeamProps } from '../custom/lightModel';
import { freeProblems as traceFreeProblems, parcelProblems as traceParcelProblems, traceNamesProblems as traceTraceNamesProblems, lensProblems as traceLensProblems, traceCodeProblems as traceTraceCodeProblems, traceLockProblems as traceTraceLockProblems, climbProblems as traceClimbProblems, signsProblems as traceSignsProblems, lastWindowProblems as traceLastWindowProblems, type RoomsFreeProps, type ParcelMapProps, type TraceNamesProps, type TraceLensProps, type TraceCodeProps, type TraceLockProps, type TraceClimbProps, type TraceSignsProps, type LastWindowProps } from '../custom/traceModel';
import { scrollProblems as sitterScrollProblems, kitchenProblems as sitterKitchenProblems, nameProblems as sitterNameProblems, cutProblems as sitterCutProblems, listsProblems as sitterListsProblems, denyProblems as sitterDenyProblems, shelvesProblems as sitterShelvesProblems, modesProblems as sitterModesProblems, catProblems as sitterCatProblems, type RulesScrollProps, type SitterKitchenProps, type SitterNamesProps, type ScrollCutProps, type KeyListsProps, type DenyFirstProps, type RuleShelvesProps, type SitterModesProps, type CatSevenProps } from '../custom/sitterModel';
import { monoWidth } from '../theme/textWidth';
import { helpProblems, toolBeltProblems, replySplitProblems, ringProblems, shoeProblems, type HelpLineProps, type ToolBeltProps, type ReplySplitProps, type LoopRingProps, type ShoeWaitProps } from '../custom/toolModel';
import { shopProblems, bankProblems, whoProblems, riskProblems, loopResultProblems, receiptProblems, type ShopRefundProps, type BankCounterProps, type WhoDoesProps, type OneInThousandProps, type ResultLoopProps, type ReceiptProofProps } from '../custom/bankModel';
import { nextTokenProblems, type NextTokenProps } from '../custom/nextTokenModel';
import { freeArea } from '../custom/whiteArea';
import { examProblems, lessonProblems, type ExamCardProps } from '../custom/examModel';
import { checkFolder, type FolderEvent } from '../folder';
import type { Anchor, CustomSpec } from './schema';

type R = (a: Anchor, label: string) => number;
type Fail = (m: string) => void;

/** memory tags (bottom band): one at a time */
const resolveTags = (tags: Array<{ text: string; at: Anchor; until?: Anchor; accent?: { word: number; tone: 'coral' | 'teal' } }>, R: R, fail: Fail, who: string): FridgeTag[] => {
  const out = tags.map((t, i) => ({ text: t.text, at: R(t.at, `${who} tag ${i + 1} "${t.text}"`), ...(t.until ? { until: R(t.until, `${who} tag ${i + 1} until`) } : {}), ...(t.accent ? { accent: t.accent } : {}) }));
  out.forEach((t, i) => { if (i && t.at < (out[i - 1].until ?? Infinity)) fail(`${who}: tag "${t.text}" starts before tag "${out[i - 1].text}" has gone (give the earlier one an until)`); });
  return out;
};

/** corner pills and name chips: the same in every flow component (TASK-036) */
type PillSpec = { text: string; icon: 'doc' | 'none'; at: Anchor; until: Anchor };
const common = (p: { pills: PillSpec[]; chips: Array<{ text: string; at: Anchor; until: Anchor }> }, r: (a: Anchor, l: string) => number) => ({
  pills: p.pills.map((x) => ({ text: x.text, icon: x.icon, at: r(x.at, `pill "${x.text}"`), until: r(x.until, `pill "${x.text}" until`) })),
  chips: p.chips.map((x) => ({ text: x.text, at: r(x.at, `chip "${x.text}"`), until: r(x.until, `chip "${x.text}" until`) })),
});

/** TASK-A01: tags and name chips of a course scene (the accent word gets the look's active colour) */
type CourseBand = { tags: Array<{ text: string; at: Anchor; until?: Anchor; accent?: number }>; chips: Array<{ text: string; at: Anchor; until: Anchor }> };
const courseBand = (p: CourseBand, R: R, fail: Fail, who: string) => ({
  tags: resolveTags(p.tags.map(({ accent, ...t }) => ({ ...t, ...(accent !== undefined ? { accent: { word: accent, tone: 'teal' as const } } : {}) })), R, fail, who),
  chips: common({ pills: [], chips: p.chips }, (a, l) => R(a, `${who} ${l}`)).chips,
});
/** lessons 2.6 to 5.4: every anchor in the props becomes a frame, and snake_case becomes camelCase. Anchors stand under `at`, `until`, `…_at` and the names below; a list of anchors may stand there too. */
const FRAME_KEYS = new Set(['at', 'until', 'go', 'knock', 'tap', 'knocks', 'rounds', 'takes', 'tries', 'pulses', 'sends', 'asks', 'bots', 'mails', 'checks']);
const isAnchor = (v: unknown): v is Anchor => typeof v === 'string' || (typeof v === 'object' && v !== null && 'phrase' in v);
const framesOf = (v: unknown, r: (a: Anchor, l: string) => number, path: string, key = ''): unknown => {
  if (Array.isArray(v)) return v.map((x, i) => framesOf(x, r, `${path} ${i + 1}`, key));
  if ((FRAME_KEYS.has(key) || key.endsWith('_at')) && isAnchor(v)) return r(v, path);
  if (typeof v !== 'object' || v === null) return v;
  return Object.fromEntries(Object.entries(v).filter(([k, x]) => x !== undefined && k !== 'tags' && k !== 'chips').map(([k, x]) => [k.replace(/_([a-z])/g, (_, a: string) => a.toUpperCase()), framesOf(x, r, `${path} ${k}`.trim(), k)]));
};
type ReplySpec = Omit<Extract<CustomSpec, { custom: 'ReplyCards' }>['props'], 'tags' | 'chips'>;
const resolveReply = (p: ReplySpec, r: (a: Anchor, l: string) => number): Omit<ReplyCardsProps, 'tags' | 'chips'> => {
  const at = r(p.content.at, 'content');
  return {
    content: { at, blocks: p.content.blocks.map((b, i) => ({ type: b.type, ...(b.text ? { text: b.text } : {}), at: b.at !== undefined ? r(b.at, `content block ${i + 1}`) : at + 6 + 6 * i, ...(b.over ? { over: b.over } : {}) })), ...(p.content.cut_at !== undefined ? { cutAt: r(p.content.cut_at, 'content cut_at') } : {}) },
    stop: { at: r(p.stop.at, 'stop'), reason: p.stop.reason, ...(p.stop.flip ? { flip: { at: r(p.stop.flip.at, 'stop flip'), reason: p.stop.flip.reason, before: p.stop.flip.before } } : {}) },
    usage: { at: r(p.usage.at, 'usage'), input: p.usage.input, output: p.usage.output },
    focus: p.focus.map((x) => ({ at: r(x.at, `focus ${x.part}`), part: x.part })),
  };
};

export const resolveCustomProps = (spec: CustomSpec, R: R, fail: Fail): Record<string, unknown> => {
  switch (spec.custom) {
    case 'StepList': {
      const p = spec.props;
      const items = p.items.map((it, i) => ({ ...(it.no ? { no: it.no } : {}), title: it.title, ...(it.gist ? { gist: it.gist } : {}), ...(it.icon ? { icon: it.icon } : {}), at: R(it.at, `StepList item ${i + 1} "${it.title}"`) }));
      items.forEach((it, i) => { if (i && it.at <= items[i - 1].at) fail(`StepList: item ${i + 1} ("${it.title}") lands at f${it.at}, not after item ${i} (f${items[i - 1].at})`); });
      return { mode: p.mode, items, ...(p.pulses.length ? { pulses: p.pulses.map((a, i) => R(a, `StepList pulse ${i + 1}`)) } : {}) };
    }
    case 'CompareTable': {
      const table = (p: typeof spec.props, tag: string) => {
        const columns = p.columns.map((c, i) => ({ head: c.head, at: R(c.at, `CompareTable${tag} column ${i + 1} head`) }));
        const rows = p.rows.map((r) => ({ label: r.label, cells: r.cells.map((c) => ({ text: c.text, at: R(c.at, `CompareTable${tag} "${r.label}" · ${c.text}`) })) }));
        const underlines = p.underlines.map((u) => {
          const cell = p.rows[u.row]?.cells[u.col];
          if (!cell) fail(`CompareTable underline "${u.word}": no cell at row ${u.row}, col ${u.col}`);
          else if (!normTokens(cell.text).includes(normTokens(u.word)[0])) fail(`CompareTable underline: "${u.word}" is not a word of "${cell.text}"`);
          return { row: u.row, col: u.col, word: u.word, at: R(u.at, `CompareTable underline "${u.word}"`) };
        });
        for (const m of p.mono) if (!p.rows.some((r) => r.cells.some((c) => c.text.includes(m)))) fail(`CompareTable mono span "${m}" is not in any cell`);
        return { columns, rows, mono: p.mono, underlines, ...(p.footer ? { footer: { text: p.footer.text, at: R(p.footer.at, 'CompareTable footer') } } : {}) };
      };
      const p = spec.props;
      return { ...table(p, ''), ...(p.then && p.swap_at ? { then: table(p.then as typeof spec.props, ' (second table)'), swapAt: R(p.swap_at, 'CompareTable swap_at') } : {}) };
    }
    case 'FlipCards': {
      const p = spec.props;
      const cards = p.cards.map((c, i) => {
        const focus = R(c.focus, `FlipCards card ${i + 1} focus`);
        const flip = R(c.flip, `FlipCards card ${i + 1} flip`);
        if (flip <= focus) fail(`FlipCards card ${i + 1}: flips (f${flip}) before it is asked (f${focus})`);
        const lines = c.lines?.map((l, li) => ({ text: l.text, at: R(l.at, `FlipCards card ${i + 1} answer line ${li + 1}`) }));
        lines?.forEach((l, li) => { if (li && l.at <= lines[li - 1].at) fail(`FlipCards card ${i + 1}: answer line ${li + 1} (f${l.at}) is not after line ${li} (f${lines[li - 1].at})`); });
        return { eyebrow: c.eyebrow, ...(c.back ? { back: c.back } : {}), question: c.question, answer: c.answer, focus, flip, ...(lines ? { lines } : {}) };
      });
      cards.forEach((c, i) => { if (i && c.focus <= cards[i - 1].flip) fail(`FlipCards card ${i + 1} is asked (f${c.focus}) before card ${i} flips (f${cards[i - 1].flip})`); });
      return { cards, cueText: p.cue_text, ...(p.tags.length ? { tags: courseBand({ tags: p.tags, chips: [] }, R, fail, 'FlipCards').tags } : {}) };
    }
    case 'Outro': {
      const p = spec.props;
      const actions = p.actions.map((a) => ({ icon: a.icon, label: a.label, pulse: a.pulse, at: R(a.at, `Outro pill "${a.label}"`), ...(a.until ? { until: R(a.until, `Outro pill "${a.label}" until`) } : {}) }));
      actions.forEach((a, i) => { if (i && a.at <= actions[i - 1].at) fail(`Outro: pill "${a.label}" lands at f${a.at}, not after "${actions[i - 1].label}" (f${actions[i - 1].at})`); if (a.until !== undefined && a.until <= a.at) fail(`Outro: pill "${a.label}" ends before it lands`); });
      // TASK-032: `background` is read (and removed) by the build: it becomes `bgClip` only when the clip is on disk
      return { ...(p.series ? { series: p.series } : {}), title: p.title, actions, ...(p.background === 'clip' ? { background: 'clip' } : {}) };
    }
    case 'HashZones': {
      const p = spec.props;
      const servers = p.servers.map((s) => ({ id: s.id, label: s.label ?? s.id, ...(s.hash_name ? { hashName: s.hash_name } : {}), ...(s.hash_sep ? { hashSep: s.hash_sep } : {}), vnodes: s.vnodes, weight: s.weight, active: s.active, at: s.at ? R(s.at, `HashZones server ${s.id} lands`) : 0 }));
      const ids = new Set(servers.map((s) => s.id));
      if (ids.size !== servers.length) fail('HashZones: duplicate server id');
      const keys = Array.isArray(p.keys) ? p.keys : Array.from({ length: p.keys.count }, (_, i) => `${(p.keys as { prefix: string }).prefix}${i + 1}`);
      const opt = (a: Anchor | undefined, l: string) => (a ? R(a, l) : undefined);
      const events = p.events.map((e) => {
        const sweepAt = opt(e.sweep_at, `HashZones event ${e.id} sweep`), pointAt = opt(e.point_at, `HashZones event ${e.id} points`), arcAt = opt(e.arc_at, `HashZones event ${e.id} arc`);
        return { id: e.id, at: R(e.at, `HashZones event ${e.id}`), kind: e.kind, server: e.server, ...(e.vnodes !== undefined ? { vnodes: e.vnodes } : {}), ...(e.weight !== undefined ? { weight: e.weight } : {}), ...(sweepAt !== undefined ? { sweepAt } : {}), ...(pointAt !== undefined ? { pointAt } : {}), ...(arcAt !== undefined ? { arcAt } : {}) };
      });
      events.forEach((e, i) => {
        for (const sid of Array.isArray(e.server) ? e.server : [e.server]) if (!ids.has(sid)) fail(`HashZones event ${e.id}: unknown server "${sid}"`);
        if (i && e.at < events[i - 1].at + MIN_EVENT_GAP) fail(`HashZones: event ${e.id} (f${e.at}) must come at least ${MIN_EVENT_GAP} frames after ${events[i - 1].id} (f${events[i - 1].at})`);
      });
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('HashZones: duplicate event id');
      const evIds = new Set(events.map((e) => e.id));
      for (const c of [p.counter, p.mod_n]) if (c && !evIds.has(c.event)) fail(`HashZones: no event "${c.event}" for the counter`);
      const lookups = p.lookups.map((l) => { if (!keys.includes(l.key)) fail(`HashZones lookup: no key "${l.key}"`); const showAt = opt(l.show_at, `HashZones lookup ${l.key} shows`); return { key: l.key, at: R(l.at, `HashZones lookup ${l.key}`), ...(showAt !== undefined ? { showAt } : {}) }; });
      const out: ZonesProps = {
        servers, keys, events, lookups, names: p.names,
        ...(p.curl ? { curl: { lineAt: R(p.curl.line_at, 'HashZones number line'), at: R(p.curl.at, 'HashZones curl'), ...(p.curl.dur ? { dur: p.curl.dur } : {}) } } : {}),
        ...(p.areas ? { areasAt: R(p.areas.at, 'HashZones areas') } : {}),
        ...(p.rest_at ? { restAt: R(p.rest_at, 'HashZones rest of the keys') } : {}),
        ...(p.pct_at ? { pctAt: R(p.pct_at, 'HashZones percent') } : {}),
        ...(p.bars ? { barsAt: R(p.bars.at, 'HashZones bars'), ...(p.bars.off ? { barsOff: R(p.bars.off, 'HashZones bars off') } : {}), ...(p.bars.back ? { barsBack: R(p.bars.back, 'HashZones bars back') } : {}) } : {}),
        ...(p.counter ? { counter: { at: R(p.counter.at, 'HashZones counter'), event: p.counter.event, pulses: p.counter.pulses.map((a) => R(a, 'HashZones counter pulse')) } } : {}),
        ...(p.mod_n ? { modN: { at: R(p.mod_n.at, 'HashZones mod N'), event: p.mod_n.event } } : {}),
        ...(p.chip ? { chip: { at: R(p.chip.at, 'HashZones chip'), text: p.chip.text, ...(p.chip.len ? { len: p.chip.len } : {}) } } : {}),
        ...(p.focus.length ? { focus: p.focus.map((x) => ({ server: x.server, at: R(x.at, 'HashZones focus') })) } : {}),
        ...(p.key_label ? { keyLabel: true } : {}),
        ...(p.seam_label ? { seamLabel: R(p.seam_label, 'HashZones seam label') } : {}),
        ...(p.point_names ? (ids.has(p.point_names.server) ? { pointNames: { server: p.point_names.server, at: R(p.point_names.at, 'HashZones point names'), ...(p.point_names.len ? { len: p.point_names.len } : {}) } } : fail(`HashZones point_names: unknown server "${p.point_names.server}"`)) : {}),
        ...(p.bar_tag ? (ids.has(p.bar_tag.server) ? { barTag: { server: p.bar_tag.server, at: R(p.bar_tag.at, 'HashZones bar tag'), text: p.bar_tag.text } } : fail(`HashZones bar_tag: unknown server "${p.bar_tag.server}"`)) : {}),
        ...(p.zero_off ? { zeroOffAt: R(p.zero_off, 'HashZones zero off') } : {}),
        ...(p.pulses.length ? { pulses: p.pulses.map((q, i) => (typeof q === 'object' && 'at' in q && !('phrase' in q) ? { at: R(q.at, `HashZones pulse ${i + 1}`), ...(q.server ? { server: q.server } : {}), ...(q.bars ? { bars: true } : {}), ...(q.seam ? { seam: true } : {}), ...(q.label ? { label: true } : {}), ...(q.dur ? { dur: q.dur } : {}) } : R(q as Anchor, `HashZones pulse ${i + 1}`))) } : {}),
      };
      for (const l of lookups) if (l.showAt !== undefined && l.showAt > l.at) fail(`HashZones lookup ${l.key}: the key shows (f${l.showAt}) after its arrow (f${l.at})`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CacheFlow': {
      const p = spec.props;
      const keysOf = Object.keys(p.db);
      const opt = (a: Anchor | undefined, l: string) => (a ? R(a, l) : undefined);
      const events = p.events.map((e) => {
        if (e.kind !== 'reset' && !e.key) fail(`CacheFlow event ${e.id}: ${e.kind} needs a key`);
        if (e.key && e.kind === 'write' && !keysOf.includes(e.key)) fail(`CacheFlow event ${e.id}: write to "${e.key}", which is not a database row`);
        if (e.kind === 'write' && (!e.value || !e.mode)) fail(`CacheFlow event ${e.id}: a write needs a value and a mode`);
        return { id: e.id, at: R(e.at, `CacheFlow event ${e.id}`), kind: e.kind, ...(e.key ? { key: e.key } : {}), ...(e.value ? { value: e.value } : {}), ...(e.mode ? { mode: e.mode } : {}), ...(e.flush ? { flush: true } : {}), ...(e.text ? { text: e.text } : {}),
          ...(e.stops ? { stops: { ...(e.stops.onward ? { onward: R(e.stops.onward, `CacheFlow event ${e.id} stops.onward`) } : {}), ...(e.stops.back ? { back: R(e.stops.back, `CacheFlow event ${e.id} stops.back`) } : {}), ...(e.stops.answer ? { answer: R(e.stops.answer, `CacheFlow event ${e.id} stops.answer`) } : {}) } } : {}) };
      });
      for (const e of p.events) { if (e.flush && e.mode !== 'write_back') fail(`CacheFlow event ${e.id}: flush is only for write_back`); if (e.stops && e.kind !== 'read') fail(`CacheFlow event ${e.id}: stops are only for a read`); if (e.text && e.kind !== 'reset') fail(`CacheFlow event ${e.id}: text is only for a reset`); }
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('CacheFlow: duplicate event id');
      for (const c of p.cache_init) if (c.value === undefined && !keysOf.includes(c.key)) fail(`CacheFlow cache_init "${c.key}" is not a database row (give it a value)`);
      if (p.cache_init.length > p.slots) fail(`CacheFlow: cache_init has ${p.cache_init.length} entries for ${p.slots} slots`);
      const timingAt = p.timing === true ? 0 : p.timing === false ? undefined : R(p.timing.at, 'CacheFlow timing chips');
      const fullAt = opt(p.full_at, 'CacheFlow full tag');
      const cacheAt = opt(p.cache_at, 'CacheFlow cache_at');
      const out: CacheFlowProps = {
        slots: p.slots, evict: p.evict, db: p.db, events: events as CacheFlowProps['events'],
        cacheInit: p.cache_init.map((c) => ({ key: c.key, ...(c.value ? { value: c.value } : {}), ...(c.at ? { at: R(c.at, `CacheFlow cache_init ${c.key}`) } : {}) })),
        ...(p.counter ? { counter: { at: R(p.counter.at, 'CacheFlow counter'), pulses: p.counter.pulses.map((a) => R(a, 'CacheFlow counter pulse')), ...(p.counter.ratio_at ? { ratioAt: R(p.counter.ratio_at, 'CacheFlow hit ratio') } : {}) } } : {}),
        ...(timingAt !== undefined ? { timingAt } : {}),
        steps: p.steps.map((s) => ({ no: s.no, edge: s.edge, at: R(s.at, `CacheFlow step ${s.no}`) })),
        ...(p.ttl ? (keysOf.includes(p.ttl.key) ? { ttl: { key: p.ttl.key, at: R(p.ttl.at, 'CacheFlow ttl ring'), until: R(p.ttl.until, 'CacheFlow ttl expiry'), ...(p.ttl.seconds ? { seconds: p.ttl.seconds } : {}) } } : fail(`CacheFlow ttl: "${p.ttl.key}" is not a database row`)) : {}),
        focus: p.focus.map((x) => ({ part: x.part, at: R(x.at, 'CacheFlow focus') })),
        notes: p.notes.map((n, i) => ({ at: R(n.at, `CacheFlow note ${i + 1} "${n.text}"`), text: n.text, len: n.len })),
        ...(p.lru_pointer ? { lruPointer: { at: R(p.lru_pointer.at, 'CacheFlow LRU pointer'), ...(p.lru_pointer.off ? { off: R(p.lru_pointer.off, 'CacheFlow LRU pointer off') } : {}), ...(p.lru_pointer.text ? { text: p.lru_pointer.text } : {}), ...(p.lru_pointer.newest ? { newest: true } : {}) } } : {}),
        ...(fullAt !== undefined ? { fullAt } : {}),
        ...(cacheAt !== undefined ? { cacheAt } : {}),
        ...(p.pills.length ? { pills: p.pills.map((x) => ({ text: x.text, icon: x.icon, at: R(x.at, `CacheFlow pill "${x.text}"`), until: R(x.until, `CacheFlow pill "${x.text}" until`) })) } : {}),
        ...(p.load.length ? { load: p.load.map((l) => ({ at: R(l.at, 'CacheFlow load'), to: l.to })) } : {}),
        ...(p.tags.length ? { tags: resolveTags(p.tags, R, fail, 'CacheFlow') } : {}),
        ...(p.pulses.length ? { pulses: p.pulses.map((x) => { if (x.key && !keysOf.includes(x.key)) fail(`CacheFlow pulse: "${x.key}" is not a database row`); return { at: R(x.at, 'CacheFlow pulse'), ...(x.key ? { key: x.key } : {}), ...(x.part ? { part: x.part } : {}) }; }) } : {}),
        ...(p.crash_at ? { crashAt: R(p.crash_at, 'CacheFlow crash') } : {}),
        ...(p.show_served ? { showServed: true } : {}),
        ...(p.cold ? { cold: { at: R(p.cold.at, 'CacheFlow cold tag'), until: R(p.cold.until, 'CacheFlow cold tag until') } } : {}),
        ...(p.echo ? { echo: { items: p.echo.items.map((x) => ({ text: x.text, at: R(x.at, `CacheFlow echo "${x.text}"`) })), until: R(p.echo.until, 'CacheFlow echo until') } } : {}),
        hue: '',
      };
      // the note chip and the memory tag share the bottom band
      for (const t of out.tags ?? []) for (const n of out.notes) if (t.at < n.at + n.len && n.at < (t.until ?? Infinity)) fail(`CacheFlow: note "${n.text}" and tag "${t.text}" are on screen together`);
      out.notes.forEach((n, i) => { if (i && n.at < out.notes[i - 1].at + Math.min(out.notes[i - 1].len, MIN_NOTE_LEN * 4)) fail(`CacheFlow: note "${n.text}" (f${n.at}) starts before the note "${out.notes[i - 1].text}" is gone (f${out.notes[i - 1].at + out.notes[i - 1].len}); shorten its len`); });
      if (out.ttl && out.ttl.until <= out.ttl.at) fail('CacheFlow ttl: it expires before the ring starts');
      if (out.crashAt !== undefined) for (const e of out.events) if (e.at > out.crashAt) fail(`CacheFlow: event ${e.id} comes after the cache has crashed`);
      if (out.crashAt !== undefined && out.events.some((e) => e.flush && e.at < out.crashAt! && e.at + 130 > out.crashAt!)) fail('CacheFlow: a flushed write_back cannot also be lost in the crash (drop flush)');
      for (const x of eventSpacingProblems(buildCache(out))) fail(x);
      return out as unknown as Record<string, unknown>;
    }
    case 'HashClock': {
      const p = spec.props;
      const servers = p.servers.map((s) => ({ id: s.id, label: s.label ?? s.id, ...(s.color ? { color: s.color } : {}), hours: s.hours, active: s.active, at: s.at ? R(s.at, `HashClock pin ${s.id}`) : 0 }));
      const ids = new Set(servers.map((s) => s.id));
      if (ids.size !== servers.length) fail('HashClock: duplicate server id');
      const people = p.people.map((x) => ({ name: x.name, hour: x.hour, at: x.at ? R(x.at, `HashClock person ${x.name}`) : 0 }));
      const names = people.map((x) => x.name);
      if (new Set(names).size !== names.length) fail('HashClock: duplicate person');
      const known = (who: string, what: string) => { if (!names.includes(who)) fail(`HashClock ${what}: no person "${who}"`); };
      const events = p.events.map((e) => {
        if (!ids.has(e.server)) fail(`HashClock event ${e.id}: unknown server "${e.server}"`);
        if (e.kind === 'move' && !e.hours) fail(`HashClock event ${e.id}: move needs hours`);
        return { id: e.id, at: R(e.at, `HashClock event ${e.id}`), kind: e.kind, server: e.server, ...(e.hours ? { hours: e.hours } : {}) };
      });
      events.forEach((e, i) => { if (i && e.at < events[i - 1].at + MIN_CLOCK_EVENT_GAP) fail(`HashClock: event ${e.id} (f${e.at}) must come at least ${MIN_CLOCK_EVENT_GAP} frames after ${events[i - 1].id} (f${events[i - 1].at})`); });
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('HashClock: duplicate event id');
      const walks = p.walks.map((w, i) => { const who = w.who === 'all' ? names : w.who; who.forEach((x) => known(x, `walk ${i + 1}`)); return { who, at: R(w.at, `HashClock walk ${i + 1}`) }; });
      const pulses = p.pulses.map((q, i) => { q.who.forEach((x) => known(x, `pulse ${i + 1}`)); return { who: q.who, at: R(q.at, `HashClock pulse ${i + 1}`) }; });
      if (p.counter && !events.some((e) => e.id === p.counter!.event)) fail(`HashClock counter: no event "${p.counter.event}"`);
      const out: HashClockProps = {
        servers, people, events, walks, pulses,
        ...(p.resolve_at ? { resolveAt: R(p.resolve_at, 'HashClock resolve_at') } : {}),
        ...(p.follow ? { follow: true } : {}),
        ...(p.tint === true ? { tintAt: 0 } : typeof p.tint === 'object' ? { tintAt: R(p.tint.at, 'HashClock tint') } : {}),
        tags: p.tags.map((t, i) => ({ text: t.text, at: R(t.at, `HashClock tag ${i + 1} "${t.text}"`), ...(t.until ? { until: R(t.until, `HashClock tag ${i + 1} until`) } : {}), ...(t.accent ? { accent: t.accent } : {}) })),
        ...(p.center_label ? { centerLabel: { text: p.center_label.text, at: R(p.center_label.at, 'HashClock center label') } } : {}),
        ...(p.counter ? { counter: { at: R(p.counter.at, 'HashClock counter'), event: p.counter.event, ...(p.counter.ghost ? { ghost: p.counter.ghost } : {}) } } : {}),
        ...(p.compare ? { compare: { at: R(p.compare.at, 'HashClock compare'), rows: p.compare.rows.map((r, i) => ({ label: r.label, value: r.value, tone: r.tone, at: R(r.at, `HashClock compare row ${i + 1}`) })) } } : {}),
        ...(p.shares ? { shares: { at: R(p.shares.at, 'HashClock shares'), fair: p.shares.fair } } : {}),
        notes: p.notes.map((n, i) => ({ text: n.text, at: R(n.at, `HashClock note ${i + 1}`) })),
      };
      out.tags.forEach((t, i) => { if (i && t.at < (out.tags[i - 1].until ?? Infinity)) fail(`HashClock: tag "${t.text}" starts before tag "${out.tags[i - 1].text}" has gone (give the earlier one an until)`); });
      try {
        const m = buildClock(out);
        const most = Math.max(...m.sim.states.map((st) => st.points.length));
        if (most > 9) fail(`HashClock: ${most} pins on the clock at once (at most 9)`);
      } catch (e) { fail(`HashClock: ${(e as Error).message}`); }
      return out as unknown as Record<string, unknown>;
    }
    case 'CountOff': {
      const p = spec.props;
      const servers = p.servers.map((s) => ({ id: s.id, label: s.label ?? s.id, ...(s.color ? { color: s.color } : {}) }));
      const sids = new Set(servers.map((s) => s.id));
      const names = p.people.map((x) => x.name);
      const opt = (a: Anchor | undefined, l: string) => (a ? R(a, l) : undefined);
      const out: CountOffProps = { people: p.people, servers, pills: [], tags: [] };
      if (p.system) {
        const s = p.system;
        const base = Array.isArray(s.people_at) ? undefined : opt(s.people_at, 'CountOff people');
        const peopleAt = Array.isArray(s.people_at)
          ? (s.people_at.length === names.length ? s.people_at.map((a, i) => R(a, `CountOff person ${names[i]}`)) : (fail(`CountOff: people_at has ${s.people_at.length} anchors for ${names.length} people`), names.map(() => 0)))
          : names.map((_, i) => (base ?? 0) + i * 6);
        const serversAt: Record<string, number> = {};
        for (const [id, a] of Object.entries(s.servers_at)) { if (!sids.has(id)) fail(`CountOff servers_at: unknown server "${id}"`); serversAt[id] = R(a, `CountOff box ${id}`); }
        const rule = s.rule.map((r, i) => { if (r.n > servers.length) fail(`CountOff rule ${i + 1}: mod ${r.n} needs ${r.n} servers`); return { at: R(r.at, `CountOff rule ${i + 1}`), n: r.n }; });
        if (s.question && !names.includes(s.question.who)) fail(`CountOff question: no person "${s.question.who}"`);
        out.system = {
          at: opt(s.at, 'CountOff system') ?? 0, ...(s.until ? { until: R(s.until, 'CountOff system until') } : {}), names: s.names,
          ...(s.keys_at ? { keysAt: R(s.keys_at, 'CountOff keys heading') } : {}), peopleAt, serversAt, subs: s.subs,
          db: { at: opt(s.db.at, 'CountOff database') ?? 0, label: s.db.label, ...(s.db.sub ? { sub: s.db.sub } : {}) }, rule,
          ...(s.traffic ? { traffic: { at: R(s.traffic.at, 'CountOff traffic'), until: R(s.traffic.until, 'CountOff traffic until') } } : {}),
          ...(s.flood ? { flood: { at: R(s.flood.at, 'CountOff flood') } } : {}),
          ...(s.db_tag ? { dbTag: { text: s.db_tag.text, at: R(s.db_tag.at, 'CountOff database tag') } } : {}),
          ...(s.question ? { question: { at: R(s.question.at, 'CountOff question'), who: s.question.who } } : {}),
        };
        for (let i = 1; i < rule.length; i++) if (rule[i].at <= rule[i - 1].at) fail('CountOff: rules must be in time order');
        for (const r of rule) for (const x of p.people) { const o = servers[x.hash % r.n]?.id; if (o && serversAt[o] !== undefined && serversAt[o] > r.at) fail(`CountOff: rule ÷${r.n} sends ${x.name} to ${o} before its box lands`); }
      }
      if (p.kids) {
        const k = p.kids;
        out.kids = { at: opt(k.at, 'CountOff kids') ?? 0, count: k.count, rounds: k.rounds.map((r, i) => ({ at: R(r.at, `CountOff count-off ${i + 1}`), teams: r.teams })), ...(k.until ? { until: R(k.until, 'CountOff kids until') } : {}), ...(k.moved_at ? { movedAt: R(k.moved_at, 'CountOff kids moved') } : {}), ...(k.dim_at ? { dimAt: R(k.dim_at, 'CountOff kids dim') } : {}) };
        for (const r of k.rounds) if (r.teams > servers.length) fail(`CountOff kids: ${r.teams} teams need ${r.teams} server colours`);
      }
      if (p.machine) {
        const m = p.machine;
        if (!names.includes(m.who)) fail(`CountOff machine: no person "${m.who}"`);
        out.machine = { at: R(m.at, 'CountOff machine'), who: m.who, n: m.n, numberAt: R(m.number_at, 'CountOff machine number'), divideAt: R(m.divide_at, 'CountOff machine divide'), serverAt: R(m.server_at, 'CountOff machine server'), ...(m.rule_at ? { ruleAt: R(m.rule_at, 'CountOff machine rule') } : {}), ...(m.map_at ? { mapAt: R(m.map_at, 'CountOff machine map') } : {}) };
        const mm = out.machine;
        if (!(mm.at <= mm.numberAt && mm.numberAt <= mm.divideAt && mm.divideAt <= mm.serverAt)) fail('CountOff machine: steps out of order (at ≤ number_at ≤ divide_at ≤ server_at)');
      }
      if (p.table) {
        const t = p.table;
        out.table = { at: R(t.at, 'CountOff table'), cols: t.cols.map((c, i) => ({ n: c.n, at: R(c.at, `CountOff table column ${i + 1}`) })), movedAt: R(t.moved_at, 'CountOff table moved'), counterAt: R(t.counter_at, 'CountOff table counter'), ...(t.flood_at ? { floodAt: R(t.flood_at, 'CountOff table flood') } : {}), ...(t.db_at ? { dbAt: R(t.db_at, 'CountOff table database') } : {}) };
        for (const c of t.cols) if (c.n > servers.length) fail(`CountOff table: ÷${c.n} needs ${c.n} servers`);
      }
      out.pills = p.pills.map((x) => ({ text: x.text, icon: x.icon, at: R(x.at, `CountOff pill "${x.text}"`), until: R(x.until, `CountOff pill "${x.text}" until`) }));
      out.tags = p.tags.map((t, i) => ({ text: t.text, at: R(t.at, `CountOff tag ${i + 1} "${t.text}"`), ...(t.until ? { until: R(t.until, `CountOff tag ${i + 1} until`) } : {}), ...(t.accent ? { accent: t.accent } : {}) }));
      out.tags.forEach((t, i) => { if (i && t.at < (out.tags[i - 1].until ?? Infinity)) fail(`CountOff: tag "${t.text}" starts before tag "${out.tags[i - 1].text}" has gone (give the earlier one an until)`); });
      return out as unknown as Record<string, unknown>;
    }
    case 'FridgeStory': {
      const p = spec.props;
      const opt = (a: Anchor | undefined, l: string) => (a ? R(a, l) : undefined);
      const ren = (r: { home?: { text: string; at: Anchor }; fridge?: { text: string; at: Anchor }; store?: { text: string; at: Anchor } }, l: string): Rename => Object.fromEntries(Object.entries(r).flatMap(([k, v]) => (v ? [[k, { text: v.text, at: R(v.at, `${l} ${k}`) }]] : [])));
      const out: FridgeStoryProps = { pills: p.pills.map((x) => ({ text: x.text, icon: x.icon, at: R(x.at, `FridgeStory pill "${x.text}"`), until: R(x.until, `FridgeStory pill "${x.text}" until`) })), tags: resolveTags(p.tags, R, fail, 'FridgeStory') };
      if (p.hook) { const h = p.hook; const fr = opt(h.fridge_at, 'FridgeStory hook fridge'); out.hook = { item: h.item, from: h.from, to: h.to, dbAt: R(h.db_at, 'FridgeStory hook database'), changeAt: R(h.change_at, 'FridgeStory hook change'), savedAt: R(h.saved_at, 'FridgeStory hook saved'), pageAt: R(h.page_at, 'FridgeStory hook page'), refreshAt: h.refresh_at.map((a, i) => R(a, `FridgeStory hook refresh ${i + 1}`)), ...(h.compare_at ? { compareAt: R(h.compare_at, 'FridgeStory hook compare') } : {}), ...(fr !== undefined ? { fridgeAt: fr } : {}) }; }
      if (p.trip) {
        const t = p.trip;
        out.trip = {
          homeAt: R(t.home_at, 'FridgeStory home'), fridgeAt: R(t.fridge_at, 'FridgeStory fridge'), storeAt: R(t.store_at, 'FridgeStory store'),
          trips: t.trips.map((x, i) => ({ kind: x.kind, at: R(x.at, `FridgeStory trip ${i + 1}`) })), rename: ren(t.rename, 'FridgeStory rename'),
          glow: t.glow.map((g) => ({ part: g.part, at: R(g.at, `FridgeStory glow ${g.part}`) })),
          ...(t.costs ? { costs: { toyAt: R(t.costs.toy_at, 'FridgeStory toy numbers'), store: { text: t.costs.store.text, at: R(t.costs.store.at, 'FridgeStory store cost') }, fridge: { text: t.costs.fridge.text, at: R(t.costs.fridge.at, 'FridgeStory fridge cost') } } } : {}),
        };
      }
      if (p.shelves) {
        const s = p.shelves, c = s.cache;
        out.shelves = {
          at: R(s.at, 'FridgeStory shelves'), items: s.items.map((x) => ({ name: x.name, note: x.note, at: R(x.at, `FridgeStory item ${x.name}`) })),
          newcomer: { name: s.newcomer.name, at: R(s.newcomer.at, 'FridgeStory newcomer') }, oldestAt: R(s.oldest_at, 'FridgeStory oldest'), leaveAt: R(s.leave_at, 'FridgeStory leave'),
          ...(c ? { cache: { at: R(c.at, 'FridgeStory cache'), items: c.items, newcomer: c.newcomer, newcomerAt: R(c.newcomer_at, 'FridgeStory cache newcomer'), fullAt: R(c.full_at, 'FridgeStory cache full'), leaveAt: R(c.leave_at, 'FridgeStory cache leave'), evictedAt: R(c.evicted_at, 'FridgeStory evicted') } } : {}),
        };
        if (spec.expect) for (const x of checkShelves(out.shelves, spec.expect)) fail(x);
      } else if (spec.expect) fail('FridgeStory expect: only the shelves view has checks');
      if (p.cards) { const u = opt(p.cards.until, 'FridgeStory cards until'); out.cards = { items: p.cards.items.map((x) => ({ title: x.title, note: x.note, icon: x.icon, at: R(x.at, `FridgeStory card ${x.title}`) })), pulses: p.cards.pulses.map((a) => R(a, 'FridgeStory card pulse')), ...(u !== undefined ? { until: u } : {}) }; }
      if (p.rush) { const r = p.rush; out.rush = { at: R(r.at, 'FridgeStory rush'), emptyAt: R(r.empty_at, 'FridgeStory rush empty'), goAt: R(r.go_at, 'FridgeStory rush go'), rename: ren(r.rename, 'FridgeStory rush rename'), expireAt: R(r.expire_at, 'FridgeStory rush expire'), hitAt: R(r.hit_at, 'FridgeStory rush hit'), fixAt: R(r.fix_at, 'FridgeStory rush fix'), count: r.count }; }
      for (const x of fridgeProblems(out)) fail(x);
      return out as unknown as Record<string, unknown>;
    }
    case 'NotebookStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `NotebookStory ${l}`);
      const out: NotebookStoryProps = {
        ...(p.hook ? { hook: { orders: p.hook.orders, back: p.hook.back, dbAt: r(p.hook.db_at, 'hook db_at'), crashAt: r(p.hook.crash_at, 'hook crash_at'), goneAt: r(p.hook.gone_at, 'hook gone_at'), clock: { from: p.hook.clock.from, to: p.hook.clock.to, at: r(p.hook.clock.at, 'hook clock') },
          backAt: r(p.hook.back_at, 'hook back_at'), missingAt: r(p.hook.missing_at, 'hook missing_at'), messageAt: r(p.hook.message_at, 'hook message_at'), questionAt: r(p.hook.question_at, 'hook question_at'), notebookAt: r(p.hook.notebook_at, 'hook notebook_at') } } : {}),
        ...(p.one ? { one: { at: r(p.one.at, 'one at'), name: { text: p.one.name.text, at: r(p.one.name.at, 'one name') }, readersAt: r(p.one.readers_at, 'one readers_at'), lostAt: r(p.one.lost_at, 'one lost_at'), until: r(p.one.until, 'one until') } } : {}),
        ...(p.stack ? { stack: { at: r(p.stack.at, 'stack at'), cacheAt: r(p.stack.cache_at, 'stack cache_at'), dbAt: r(p.stack.db_at, 'stack db_at'), ringAt: r(p.stack.ring_at, 'stack ring_at') } } : {}),
        ...(p.copy ? { copy: { at: r(p.copy.at, 'copy at'), othersAt: r(p.copy.others_at, 'copy others_at'), lines: p.copy.lines.map((a, i) => r(a, `copy line ${i + 1}`)), pageAt: r(p.copy.page_at, 'copy page_at'),
          rename: { p: r(p.copy.rename.p, 'copy rename p'), r1: r(p.copy.rename.r1, 'copy rename r1'), r2: r(p.copy.rename.r2, 'copy rename r2') }, orders: p.copy.orders.map((a, i) => r(a, `copy order ${i + 1}`)), penAt: r(p.copy.pen_at, 'copy pen_at'), crossAt: r(p.copy.cross_at, 'copy cross_at') } } : {}),
        ...(p.cards ? { cards: { items: p.cards.items.map((x) => ({ ...x, at: r(x.at, `card "${x.title}"`) })), ...(p.cards.until ? { until: r(p.cards.until, 'cards until') } : {}) } } : {}),
        ...(p.coasts ? { coasts: { at: r(p.coasts.at, 'coasts at'), cutAt: r(p.coasts.cut_at, 'coasts cut_at'), cutText: p.coasts.cut_text, moveAt: r(p.coasts.move_at, 'coasts move_at'), rowsAt: r(p.coasts.rows_at, 'coasts rows_at'), barAt: r(p.coasts.bar_at, 'coasts bar_at'), barText: p.coasts.bar_text, ...(p.coasts.end_at ? { endAt: r(p.coasts.end_at, 'coasts end_at') } : {}) } } : {}),
        pulses: p.pulses.map((a) => r(a, 'pulse')),
        pills: p.pills.map((x) => ({ text: x.text, icon: x.icon, at: r(x.at, `pill "${x.text}"`), until: r(x.until, `pill "${x.text}" until`) })),
        tags: resolveTags(p.tags, R, fail, 'NotebookStory'),
        chips: p.chips.map((x) => ({ text: x.text, at: r(x.at, `chip "${x.text}"`), until: r(x.until, `chip "${x.text}" until`) })),
      };
      for (const x of notebookProblems(out)) fail(x);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReplicaFlow': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ReplicaFlow ${l}`), opt = (a: Anchor | undefined, l: string) => (a ? r(a, l) : undefined);
      const arrive = (a: Partial<Record<NodeId, Anchor>> | undefined, id: string) => (a ? { arrive: Object.fromEntries(Object.entries(a).map(([n, x]) => [n, r(x as Anchor, `event ${id} arrive ${n}`)])) } : {});
      const events = p.events.map((e) => ({ ...e, at: r(e.at, `event ${e.id}`), ...('arrive' in e ? arrive(e.arrive as Partial<Record<NodeId, Anchor>> | undefined, e.id) : {}) })) as unknown as RepEvent[];
      const out: ReplicaFlowProps = {
        init: p.init, events, showSaved: p.show_saved,
        ...(p.names ? { names: { at: r(p.names.at, 'names'), until: r(p.names.until, 'names until') } } : {}),
        ...(p.ranges_at ? { rangesAt: opt(p.ranges_at, 'ranges_at') } : {}),
        traffic: p.traffic.map((x) => ({ at: r(x.at, 'traffic'), until: r(x.until, 'traffic until'), to: x.to, every: x.every })),
        rates: p.rates.map((x) => ({ at: r(x.at, `rate "${x.text}"`), text: x.text, unit: x.unit, ...(x.note ? { note: x.note } : {}) })),
        ...(p.rates_until ? { ratesUntil: opt(p.rates_until, 'rates_until') } : {}),
        ...(p.page ? { page: { title: p.page.title, at: r(p.page.at, 'page'), reads: p.page.reads, ...(p.page.until ? { until: r(p.page.until, 'page until') } : {}) } } : {}),
        steps: p.steps.map((x) => ({ no: x.no, text: x.text, at: r(x.at, `step ${x.no}`) })),
        ...(p.steps_until ? { stepsUntil: opt(p.steps_until, 'steps_until') } : {}),
        ...(p.backup ? { backup: { at: r(p.backup.at, 'backup'), rows: p.backup.rows } } : {}),
        facts: p.facts.map((x) => ({ from: x.from, to: x.to, at: r(x.at, `fact "${x.from}"`) })),
        ...(p.label ? { label: { text: p.label.text, at: r(p.label.at, 'label'), until: r(p.label.until, 'label until') } } : {}),
        focus: p.focus.map((x) => ({ nodes: x.nodes, at: r(x.at, 'focus') })),
        pulses: p.pulses.map((x) => ({ at: r(x.at, 'pulse'), ...(x.until ? { until: r(x.until, 'pulse until') } : {}), part: x.part, ...(x.order ? { order: x.order } : {}) })),
        ...(p.question ? { question: { at: r(p.question.at, 'question'), until: r(p.question.until, 'question until') } } : {}),
        pills: p.pills.map((x) => ({ text: x.text, icon: x.icon, at: r(x.at, `pill "${x.text}"`), until: r(x.until, `pill "${x.text}" until`) })),
        tags: resolveTags(p.tags, R, fail, 'ReplicaFlow'),
        chips: p.chips.map((x) => ({ text: x.text, at: r(x.at, `chip "${x.text}"`), until: r(x.until, `chip "${x.text}" until`) })),
      };
      for (const x of replicaProblems(buildReplica(out))) fail(x);
      return out as unknown as Record<string, unknown>;
    }
    case 'DrawerStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `DrawerStory ${l}`);
      const out: DrawerStoryProps = { ...common(p, r), pulses: p.pulses.map((a) => r(a, 'pulse')), tags: resolveTags(p.tags, R, fail, 'DrawerStory') };
      if (p.hook) { const h = p.hook; out.hook = { dbAt: r(h.db_at, 'hook db_at'), fullAt: r(h.full_at, 'hook full_at'), splitAt: r(h.split_at, 'hook split_at'), shareAt: r(h.share_at, 'hook share_at'), idleAt: [r(h.idle_at[0], 'hook idle 1'), r(h.idle_at[1], 'hook idle 2')], busyAt: r(h.busy_at, 'hook busy_at'), slowAt: r(h.slow_at, 'hook slow_at'), evenAt: r(h.even_at, 'hook even_at'), drawerAt: r(h.drawer_at, 'hook drawer_at') }; }
      if (p.one) { const o = p.one; out.one = { at: r(o.at, 'one at'), early: o.early, growAt: r(o.grow_at, 'one grow_at'), fullAt: r(o.full_at, 'one full_at'), lineAt: r(o.line_at, 'one line_at'), copiesAt: r(o.copies_at, 'one copies_at'), note: { text: o.note.text, at: r(o.note.at, 'one note') }, everyAt: r(o.every_at, 'one every_at'), facts: o.facts.map((x) => ({ text: x.text, ok: x.ok, at: r(x.at, `fact "${x.text}"`) })) }; }
      if (p.split) { const s = p.split; out.split = { at: r(s.at, 'split at'), splitAt: r(s.split_at, 'split split_at'), spaceAt: r(s.space_at, 'split space_at'), fileAt: r(s.file_at, 'split file_at'), machineAt: r(s.machine_at, 'split machine_at'), renameAt: r(s.rename_at, 'split rename_at'), rates: s.rates.map((x) => ({ text: x.text, about: x.about, shards: x.shards, at: r(x.at, `rate "${x.text}"`) })), ifAt: r(s.if_at, 'split if_at') }; }
      if (p.months) { const m = p.months; out.months = { at: r(m.at, 'months at'), ruleAt: r(m.rule_at, 'months rule_at'), ranges: [r(m.ranges[0], 'months range 1'), r(m.ranges[1], 'months range 2'), r(m.ranges[2], 'months range 3')], fairAt: r(m.fair_at, 'months fair_at'), decAt: r(m.dec_at, 'months dec_at'), newAt: r(m.new_at, 'months new_at'), every: m.every, count: m.count, lineAt: r(m.line_at, 'months line_at'), hotAt: r(m.hot_at, 'months hot_at'), oldAt: r(m.old_at, 'months old_at') }; }
      if (p.path) { const x = p.path; out.path = { name: x.name, oneAt: r(x.one_at, 'path one_at'), replicasAt: r(x.replicas_at, 'path replicas_at'), busyAt: r(x.busy_at, 'path busy_at'), shardsAt: r(x.shards_at, 'path shards_at'), tool: { text: x.tool.text, note: x.tool.note, at: r(x.tool.at, 'path tool'), noteAt: r(x.tool.note_at, 'path tool note') }, until: r(x.until, 'path until') }; }
      if (p.grid) { const g = p.grid; out.grid = { name: g.name, at: r(g.at, 'grid at'), piecesAt: r(g.pieces_at, 'grid pieces_at'), from: { databases: g.from.databases, each: g.from.each, year: g.from.year, at: r(g.from.at, 'grid from'), eachAt: r(g.from.each_at, 'grid from each') }, to: { databases: g.to.databases, each: g.to.each, year: g.to.year, at: r(g.to.at, 'grid to'), eachAt: r(g.to.each_at, 'grid to each'), yearAt: r(g.to.year_at, 'grid to year') }, sameAt: r(g.same_at, 'grid same_at') }; }
      for (const x of drawerProblems(out)) fail(x);
      if (spec.expect) for (const x of checkDrawers(out, { ...(spec.expect.old ? { old: spec.expect.old } : {}), ...(spec.expect.pieces !== undefined ? { pieces: spec.expect.pieces } : {}), ...(spec.expect.fresh ? { fresh: spec.expect.fresh.map((c) => ({ drawers: c.drawers, at: r(c.at, 'expect fresh') })) } : {}) })) fail(x);
      return out as unknown as Record<string, unknown>;
    }
    case 'PizzaCall': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PizzaCall ${l}`);
      const out = { ...(framesOf(p, r, '') as object), ...common(p, r), tags: resolveTags(p.tags, R, fail, 'PizzaCall') } as PizzaCallProps;
      for (const m of [...pizzaProblems(out), ...bandProblems('PizzaCall', out.tags, out.chips)]) fail(`PizzaCall: ${m}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ServiceMap': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ServiceMap ${l}`), raw = framesOf(p, r, '') as Omit<ServiceMapProps, 'pills' | 'tags' | 'chips'>;
      const out: ServiceMapProps = { ...raw, ...common(p, r), tags: resolveTags(p.tags, R, fail, 'ServiceMap'), ...(raw.clocks ? { clocks: { ...raw.clocks, lines: raw.clocks.lines.map((l) => ({ ...l, true: secs(l.true as unknown as string) })) } } : {}) };
      const built = buildServices(out);
      for (const m of serviceProblems(out)) fail(`ServiceMap: ${m}`);
      if (spec.expect) for (const m of checkServices(built.sim, framesOf(spec.expect, (a, l) => R(a, `ServiceMap expect ${l}`), '') as ServiceExpect, { rows: built.rows, ...(out.clocks ? { log: { lines: out.clocks.lines, skewAt: (f) => skewAt(out, f) } } : {}) })) fail(`ServiceMap: ${m}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ServerGrid': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ServerGrid ${l}`);
      const out = { ...(framesOf(p, r, '') as object), ...common(p, r), tags: resolveTags(p.tags, R, fail, 'ServerGrid') } as ServerGridProps;
      for (const m of gridProblems(out)) fail(`ServerGrid: ${m}`);
      for (const c of spec.expect?.reached ?? []) { const n = gridReach(out, r(c.at, 'expect')); if (n !== c.machines) fail(`ServerGrid: STORY CHECK failed: ${n} machines have the change, expected ${c.machines}`); }
      return out as unknown as Record<string, unknown>;
    }
    case 'ShardFlow': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ShardFlow ${l}`), end = (a: Anchor | undefined, l: string) => (a ? { until: r(a, `${l} until`) } : {});
      const events = p.events.map((e) => {
        const at = r(e.at, `event ${e.id}`);
        if (e.kind === 'ask') { const { back, ...x } = e; return { ...x, at, ...(back ? { back: r(back, `event ${e.id} back`) } : {}) }; }
        if (e.kind === 'ask_all') { const { land, total_at, ...x } = e; return { ...x, at, land: land.map((a, i) => r(a, `event ${e.id} answer ${i + 1}`)), ...(total_at ? { totalAt: r(total_at, `event ${e.id} total`) } : {}) }; }
        if (e.kind === 'grow') { const { move_at, ...x } = e; return { ...x, at, ...(move_at ? { moveAt: r(move_at, `event ${e.id} move`) } : {}) }; }
        return { ...e, at };
      }) as unknown as ShardEvent[];
      const out: ShardFlowProps = {
        ...common(p, r), shards: p.shards, kind: p.kind, items: p.items, events, tags: resolveTags(p.tags, R, fail, 'ShardFlow'),
        ...(p.credit ? { credit: Object.fromEntries(Object.entries(p.credit).map(([n, v]) => [Number(n), v])) } : {}),
        names: p.names.map((x) => ({ ...x, at: r(x.at, `name ${x.name}`) })),
        ...(p.load ? { load: { at: r(p.load.at, 'load'), full: p.load.full, label: p.load.label } } : {}),
        ...(p.page ? { page: { title: p.page.title, ask: p.page.ask, unit: p.page.unit, at: r(p.page.at, 'page'), ...end(p.page.until, 'page') } } : {}),
        ...(p.list ? { list: { at: r(p.list.at, 'list') } } : {}),
        counters: p.counters.map((x) => ({ event: x.event, at: r(x.at, `counter ${x.event}`), ...end(x.until, `counter ${x.event}`) })),
        ...(p.job ? { job: { title: p.job.title, at: r(p.job.at, 'job'), ...end(p.job.until, 'job') } } : {}),
        ...(p.both ? { both: { text: p.both.text, at: r(p.both.at, 'both') } } : {}),
        ...(p.group ? { group: { shard: p.group.shard, name: p.group.name, things: p.group.things, at: r(p.group.at, 'group'), ringAt: r(p.group.ring_at, 'group ring') } } : {}),
        ...(p.compare ? { compare: { at: r(p.compare.at, 'compare'), items: p.compare.items.map((x) => ({ title: x.title, shards: x.shards, when: x.when, at: r(x.at, `compare "${x.title}"`), whenAt: r(x.when_at, `compare "${x.when}"`) })) } } : {}),
        ...(p.ladder ? { ladder: { items: p.ladder.items.map((x) => ({ text: x.text, ...(x.note ? { note: x.note } : {}), at: r(x.at, `ladder "${x.text}"`) })), until: r(p.ladder.until, 'ladder until') } } : {}),
        traffic: p.traffic.map((x) => ({ at: r(x.at, 'traffic'), until: r(x.until, 'traffic until'), every: x.every })),
        labels: p.labels.map((x) => ({ text: x.text, at: r(x.at, `label "${x.text}"`), until: r(x.until, `label "${x.text}" until`) })),
        focus: p.focus.map((x) => ({ shards: x.shards, at: r(x.at, 'focus') })),
        pulses: p.pulses.map((x) => ({ at: r(x.at, 'pulse'), ...end(x.until, 'pulse'), part: x.part as ShardFlowProps['pulses'][number]['part'], ...(x.item ? { item: x.item } : {}) })),
      };
      const m = buildShards(out);
      for (const x of shardProblems(m)) fail(x);
      if (spec.expect) {
        const ex = spec.expect, at = <T extends { at: Anchor }>(xs: T[] | undefined, l: string) => xs?.map((c) => ({ ...c, at: r(c.at, `expect ${l}`) }));
        const e = { ...ex, on: at(ex.on, 'on'), orders: at(ex.orders, 'orders'), credit: at(ex.credit, 'credit'), dark: at(ex.dark, 'dark') };
        for (const x of checkShards(m.sim, e as ShardExpect)) fail(x);
      }
      return out as unknown as Record<string, unknown>;
    }
    case 'CodePanel': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `CodePanel ${l}`);
      const lines = p.lines ?? p.code!.replace(/\n+$/, '').split('\n');
      const at = <T extends { at: Anchor; lines: string | number }>(xs: T[], l: string) => xs.map((x) => ({ at: r(x.at, `${l} ${x.lines}`), lines: parseLines(x.lines, lines.length) }));
      const out: CodePanelProps = {
        lines, lang: p.lang, side: p.side, show: at(p.show, 'show'), highlight: at(p.highlight, 'highlight'),
        note: p.note.map((n) => ({ at: r(n.at, `note "${n.text}"`), line: n.line, text: n.text, ...(n.until ? { until: r(n.until, `note "${n.text}" until`) } : {}) })),
        ...(p.beside ? { beside: { custom: 'ReplyCards' as const, props: { ...resolveReply(p.beside.props as ReplySpec, (a, l) => R(a, `ReplyCards ${l}`)), tags: [], chips: [] } } } : {}),
        ...(p.pics.length ? { pics: p.pics.map((x) => ({ at: r(x.at, `pic ${x.place}`), place: x.place, ...(x.text ? { text: x.text } : {}) })) } : {}), ...courseBand(p, R, fail, 'CodePanel'),
      };
      for (const x of codeProblems(out)) fail(`CodePanel: ${x}`);
      if (out.beside && out.side !== 'full') for (const x of replyProblems(out.beside.props, out.side === 'left' ? 'right' : 'left', freeArea(out))) fail(`ReplyCards: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReplyCards': {
      const p = spec.props;
      const out: ReplyCardsProps = { ...resolveReply(p, (a, l) => R(a, `ReplyCards ${l}`)), ...courseBand(p, R, fail, 'ReplyCards') };
      for (const x of replyProblems(out, 'full')) fail(`ReplyCards: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FolderStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `FolderStory ${l}`);
      const events = p.events.map((e) => {
        const { at: a, ...rest } = e, at = r(a, `event ${e.id}`);
        if (e.kind === 'weigh') return { id: e.id, kind: e.kind, at, ...(e.typed_at !== undefined ? { typedAt: r(e.typed_at, `event ${e.id} typed_at`) } : {}), ...(e.total_at !== undefined ? { totalAt: r(e.total_at, `event ${e.id} total_at`) } : {}), ...(e.label ? { label: e.label } : {}) };
        if (e.kind === 'pin' && e.draft) return { ...rest, at, draft: { at: r(e.draft.at, `event ${e.id} draft`), lines: e.draft.lines } };
        return { ...rest, at };
      }) as FolderEvent[];
      events.forEach((e, i) => { if (i && e.at < events[i - 1].at) fail(`FolderStory: event ${e.id} (f${e.at}) comes before ${events[i - 1].id} (f${events[i - 1].at})`); });
      const out: FolderStoryProps = {
        letters: p.letters.map((l) => ({ id: l.id, role: l.role, text: l.text, tokens: l.tokens ?? p.tokens_each })), start: p.start, names: p.names, events, ...(p.folder === 'none' ? { folderAt: NO_FOLDER } : p.folder_at !== undefined ? { folderAt: r(p.folder_at, 'folder_at') } : {}),
        marks: p.marks.map((m) => ({ letter: m.letter, at: r(m.at, `mark ${m.letter}`), is: m.is })), ...courseBand(p, R, fail, 'FolderStory'),
      };
      const m = buildFolder(out);
      for (const x of folderProblems(m)) fail(x.startsWith('FolderStory') ? x : `FolderStory: ${x}`);
      if (spec.expect) for (const x of checkFolder(m.sim, spec.expect)) fail(x);
      return out as unknown as Record<string, unknown>;
    }
    case 'ExamCard': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ExamCard ${l}`);
      const out: ExamCardProps = {
        eyebrow: p.eyebrow, question: p.question, correct: p.correct, answerAt: r(p.answer_at, 'answer_at'), cueText: p.cue_text,
        options: p.options.map((o, i) => ({ key: 'ABCD'[i], text: o.text, at: r(o.at, `option ${'ABCD'[i]}`), ...(o.reason ? { reason: { text: o.reason.text, at: r(o.reason.at, `reason ${'ABCD'[i]}`) } } : {}) })),
      };
      for (const x of examProblems(out)) fail(`ExamCard: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ChatWindow': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ChatWindow ${l}`);
      const out: ChatWindowProps = {
        title: p.title ?? '', ...courseBand(p, R, fail, 'ChatWindow'), ...(p.bot === 'other' ? { bot: 'other' as const } : {}), ...(p.door ? { door: { at: r(p.door.at, 'door'), lines: p.door.lines } } : {}),
        ...(p.pair ? { pair: p.pair.map((w) => ({ title: w.title, rows: w.rows.map((x) => ({ text: x.text, at: r(x.at, `"${x.text}"`), is: x.is, ...(x.past_at !== undefined ? { pastAt: r(x.past_at, `"${x.text}" past_at`) } : {}) })) })) } : {}),
        messages: p.messages.map((m, i) => ({ from: m.from, text: m.text, at: r(m.at, `message ${i + 1}`), ...(m.fail_at !== undefined ? { failAt: r(m.fail_at, `message ${i + 1} fail_at`) } : {}), pulses: m.pulses.map((a, j) => r(a, `message ${i + 1} pulse ${j + 1}`)) })),
      };
      for (const x of chatProblems(out)) fail(`ChatWindow: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CarStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `CarStory ${l}`);
      const out: CarStoryProps = {
        engine: { label: p.engine.label, name: p.engine.name, at: r(p.engine.at, 'engine') }, bodyAt: r(p.body_at, 'body_at'), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)),
        parts: p.parts.map((x) => { const at = r(x.at, x.part); return { part: x.part, label: x.label, name: x.name, at, nameAt: x.name_at !== undefined ? r(x.name_at, `${x.part} name_at`) : at }; }),
        ...(p.missing ? { missing: { part: p.missing.part, text: p.missing.text, at: r(p.missing.at, 'missing') } } : {}), ...courseBand(p, R, fail, 'CarStory'),
      };
      for (const x of carProblems(out)) fail(`CarStory: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RoadMap': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `RoadMap ${l}`);
      const out: RoadMapProps = {
        stops: p.stops, lit: p.lit.map((x) => ({ stop: x.stop, at: r(x.at, `stop ${x.stop}`) })), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)),
        ...(p.current ? { current: { stop: p.current.stop, at: r(p.current.at, 'current'), text: p.current.text } } : {}), ...(p.skip ? { skip: { stop: p.skip.stop, at: r(p.skip.at, 'skip'), text: p.skip.text } } : {}), ...courseBand(p, R, fail, 'RoadMap'),
      };
      for (const x of roadProblems(out)) fail(`RoadMap: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BarList': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `BarList ${l}`), keepAt = p.keep ? r(p.keep.at, 'keep') : 0;
      const out: BarListProps = {
        ...(p.title ? { title: p.title } : {}),
        rows: p.rows.map((x) => ({ label: x.label, value: x.value, at: r(x.at, `"${x.label}"`) })), unit: p.unit, ...(p.large ? { large: true } : {}),
        ...(p.keep ? { keep: { rows: p.keep.rows, at: keepAt, text: p.keep.text, textAt: p.keep.text_at !== undefined ? r(p.keep.text_at, 'keep text_at') : keepAt } } : {}), ...courseBand(p, R, fail, 'BarList'),
      };
      for (const x of barProblems(out, spec.expect)) fail(`BarList: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FactCard': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `FactCard ${l}`);
      const out: FactCardProps = {
        eyebrow: p.eyebrow, title: p.title, titleAt: p.title_at !== undefined ? r(p.title_at, 'title_at') : 6, date: { text: p.date.text, at: r(p.date.at, 'date') },
        facts: p.facts.map((x) => ({ value: x.value, label: x.label, at: r(x.at, `"${x.value} ${x.label}"`) })), notes: p.notes.map((x) => ({ text: x.text, at: r(x.at, `"${x.text}"`), strong: x.strong })), pulses: p.pulses.map((x) => ({ note: x.note, at: r(x.at, `pulse ${x.note}`) })),
      };
      for (const x of factProblems(out)) fail(`FactCard: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LibraryStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `LibraryStory ${l}`), then = (x?: { name: string; at: Anchor }) => (x ? { then: { name: x.name, at: r(x.at, `"${x.name}"`) } } : {});
      const out: LibraryStoryProps = {
        shelves: p.shelves.map((x) => ({ name: x.name, at: r(x.at, `shelf ${x.name}`) })), books: { name: p.books.name, ...then(p.books.then) }, reader: { name: p.reader.name, at: r(p.reader.at, 'reader'), ...then(p.reader.then) },
        runs: p.runs.map((x) => ({ text: x.text, at: r(x.at, `"${x.text}"`), next: x.next, nextAt: r(x.next_at, `"${x.next}"`) })), ...courseBand(p, R, fail, 'LibraryStory'),
      };
      for (const x of libraryProblems(out)) fail(`LibraryStory: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TelegraphOffice': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TelegraphOffice ${l}`), then = (x: { name: string; at: Anchor } | undefined, l: string) => (x ? { then: { name: x.name, at: r(x.at, l) } } : {}), opt = (a: Anchor | undefined, l: string) => (a !== undefined ? r(a, l) : undefined);
      const meter = (m: NonNullable<typeof p.meters.in>, l: string) => ({ name: m.name, sub: m.sub, at: r(m.at, l), ...(m.coins ? { coins: { count: m.coins.count, at: r(m.coins.at, `${l} coins`) } } : {}) });
      const out: TelegraphOfficeProps = {
        office: { sign: p.office.sign, claude: p.office.claude, ...then(p.office.then, 'office then') }, wire: p.wire, sends: p.sends.map((a, i) => r(a, `send ${i + 1}`)),
        ...(p.form ? { form: { title: p.form.title, words: p.form.words, at: r(p.form.at, 'form'), each: p.form.each, payAt: r(p.form.pay_at, 'form pay_at'), payEvery: p.form.pay_every, ...(p.form.strike ? { strike: { words: p.form.strike.words, at: r(p.form.strike.at, 'form strike') } } : {}) } } : {}),
        ...(p.display ? { display: { label: p.display.label, at: r(p.display.at, 'display'), ...then(p.display.then, 'display then') } } : {}),
        meters: { ...(p.meters.in ? { in: meter(p.meters.in, 'meter in') } : {}), ...(p.meters.out ? { out: meter(p.meters.out, 'meter out') } : {}) }, prices: p.prices, sheet: p.sheet,
        parts: p.parts.map((x) => ({ ...x, at: r(x.at, `part ${x.id}`) })), feeds: p.feeds.map((x, i) => ({ lane: x.lane, at: r(x.at, `feed ${i + 1}`) })),
        sums: { ...(p.sums.in !== undefined ? { in: r(p.sums.in, 'sum in') } : {}), ...(p.sums.out !== undefined ? { out: r(p.sums.out, 'sum out') } : {}) },
        ...(p.total ? { total: { at: r(p.total.at, 'total'), label: p.total.label } } : {}), ...(p.day ? { day: { requests: p.day.requests, at: r(p.day.at, 'day'), totalAt: r(p.day.total_at, 'day total_at') } } : {}),
        cuts: p.cuts.map((x) => ({ part: x.part, keep: x.keep, at: r(x.at, `cut ${x.part}`), until: opt(x.until, `cut ${x.part} until`), ...(x.label ? { label: x.label } : {}), centsAt: opt(x.cents_at, `cut ${x.part} cents_at`), dayAt: opt(x.day_at, `cut ${x.part} day_at`) })),
        focus: p.focus.map((x) => ({ part: x.part, at: r(x.at, `focus ${x.part}`), until: opt(x.until, `focus ${x.part} until`) })), ...(p.good ? { good: { part: p.good.part, at: r(p.good.at, 'good') } } : {}), ...(p.label ? { label: p.label } : {}), ...courseBand(p, R, fail, 'TelegraphOffice'),
      };
      for (const x of officeProblems(out, spec.expect)) fail(`TelegraphOffice: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TokenSplit': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TokenSplit ${l}`);
      const out: TokenSplitProps = {
        pieces: p.pieces.map((x) => ({ word: x.word, parts: x.parts ?? [x.word], glue: x.glue, at: r(x.at, `"${x.word}"`) })), textAt: p.text_at !== undefined ? r(p.text_at, 'text_at') : 0, ...(p.label ? { label: p.label } : {}), ...(p.count_at !== undefined ? { countAt: r(p.count_at, 'count_at') } : {}),
        extras: p.extras.map((x) => ({ text: x.text, name: x.name, at: r(x.at, `extra "${x.name}"`) })),
        ...(p.ratio ? { ratio: { at: r(p.ratio.at, 'ratio'), words: p.ratio.words, tokens: p.ratio.tokens, tokensAt: r(p.ratio.tokens_at, 'ratio tokens_at'), ...(p.ratio.more ? { more: { text: p.ratio.more.text, at: r(p.ratio.more.at, 'ratio more') } } : {}) } } : {}), ...courseBand(p, R, fail, 'TokenSplit'),
      };
      for (const x of splitProblems(out, spec.expect)) fail(`TokenSplit: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BillStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `BillStory ${l}`);
      const out: BillStoryProps = {
        shop: p.shop, ...(p.label ? { label: p.label } : {}), chats: p.chats.map((x, i) => ({ at: r(x.at, `chat ${i + 1}`), lines: x.lines })), likes: p.likes.map((a, i) => r(a, `like ${i + 1}`)),
        ...(p.note ? { note: { text: p.note.text, at: r(p.note.at, 'note') } } : {}), ...(p.shrink ? { shrink: { at: r(p.shrink.at, 'shrink'), keep: p.shrink.keep, text: p.shrink.text, textAt: r(p.shrink.text_at ?? p.shrink.at, 'shrink text_at') } } : {}),
        bills: p.bills.map((b, i) => { const at = r(b.at, `bill ${i + 1}`); return { title: b.title, dollars: b.dollars, at, amountAt: b.amount_at !== undefined ? r(b.amount_at, `bill ${i + 1} amount_at`) : at + 20 }; }),
        ...(p.diff ? { diff: { at: r(p.diff.at, 'diff') } } : {}), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), ...courseBand(p, R, fail, 'BillStory'),
      };
      for (const x of billProblems(out, spec.expect)) fail(`BillStory: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'DeskStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `DeskStory ${l}`), opt = (a: Anchor | undefined, l: string) => (a !== undefined ? r(a, l) : undefined), then = (x: { name: string; at: Anchor } | undefined, l: string) => (x ? { then: { name: x.name, at: r(x.at, l) } } : {});
      const out: DeskStoryProps = {
        desk: { name: p.desk.name, at: r(p.desk.at, 'desk'), ...then(p.desk.then, 'desk then') }, ...(p.helper ? { helper: { name: p.helper.name, at: r(p.helper.at, 'helper'), ...then(p.helper.then, 'helper then') } } : {}),
        ...(p.shelf ? { shelf: { name: p.shelf.name, at: r(p.shelf.at, 'shelf'), ...then(p.shelf.then, 'shelf then'), ...(p.shelf.note ? { note: { text: p.shelf.note.text, at: r(p.shelf.note.at, 'shelf note') } } : {}), pulses: p.shelf.pulses.map((a, i) => r(a, `shelf pulse ${i + 1}`)) } } : {}),
        papers: p.papers.map((x) => ({ id: x.id, kind: x.kind, title: x.title, ...(x.big ? { big: x.big } : {}), from: x.from, u: x.u, v: x.v, at: r(x.at, `paper ${x.id}`), liftAt: opt(x.lift_at, `paper ${x.id} lift_at`), outAt: opt(x.out_at, `paper ${x.id} out_at`), okAt: opt(x.ok_at, `paper ${x.id} ok_at`), failAt: opt(x.fail_at, `paper ${x.id} fail_at`), pulses: x.pulses.map((a, i) => r(a, `paper ${x.id} pulse ${i + 1}`)) })),
        ...(p.space ? { space: { at: r(p.space.at, 'space'), text: p.space.text, writeAt: opt(p.space.write_at, 'space write_at') } } : {}), ...(p.outside ? { outside: { title: p.outside.title, note: p.outside.note, at: r(p.outside.at, 'outside'), ...(p.outside.then ? { then: { note: p.outside.then.note, at: r(p.outside.then.at, 'outside then') } } : {}) } } : {}),
        ...(p.clutter ? { clutter: { count: p.clutter.count, at: r(p.clutter.at, 'clutter'), twinsAt: opt(p.clutter.twins_at, 'clutter twins_at'), outAt: opt(p.clutter.out_at, 'clutter out_at') } } : {}),
        gathers: p.gathers.map((g) => ({ papers: g.papers, into: g.into, at: r(g.at, `gather into ${g.into}`) })), reach: p.reach.map((x, i) => ({ to: x.to === 'rest' ? null : x.to, at: r(x.at, `reach ${i + 1}`) })), ...(p.counter ? { counter: { at: r(p.counter.at, 'counter'), until: opt(p.counter.until, 'counter until') } } : {}),
        steps: p.steps.map((s) => ({ text: s.text, at: r(s.at, `step "${s.text}"`) })), stepsAt: opt(p.steps_at, 'steps_at') ?? 0, stepPulses: p.step_pulses.map((a, i) => r(a, `step pulse ${i + 1}`)),
        labels: p.labels.map((l) => ({ text: l.text, u: l.u, v: l.v, at: r(l.at, `label "${l.text}"`), until: opt(l.until, `label "${l.text}" until`) })), glow: p.glow.map((a, i) => r(a, `glow ${i + 1}`)), ...courseBand(p, R, fail, 'DeskStory'),
      };
      for (const x of deskProblems(out, spec.expect?.papers ? { papers: spec.expect.papers.map((e, i) => ({ at: r(e.at, `expect papers ${i + 1}`), count: e.count })) } : undefined)) fail(`DeskStory: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PileChat': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PileChat ${l}`);
      const out: PileChatProps = {
        assistant: p.assistant, title: p.title, assistantAt: p.assistant_at !== undefined ? r(p.assistant_at, 'assistant_at') : 0, chatAt: p.chat_at !== undefined ? r(p.chat_at, 'chat_at') : 0, docs: p.docs.map((d) => ({ id: d.id, name: d.name, sheets: d.sheets, at: r(d.at, `doc ${d.id}`), ...(d.out_at !== undefined ? { outAt: r(d.out_at, `doc ${d.id} out_at`) } : {}) })),
        asks: p.asks.map((a, i) => { const answerAt = r(a.answer_at, `answer ${i + 1}`); return { q: a.q, at: r(a.at, `question ${i + 1}`), a: a.a, answerAt, ...(a.is ? { is: a.is, markAt: a.mark_at !== undefined ? r(a.mark_at, `mark ${i + 1}`) : answerAt + 12 } : {}), ...(a.note ? { note: { text: a.note.text, at: r(a.note.at, `note ${i + 1}`) } } : {}) }; }),
        pulses: p.pulses.map((x) => ({ doc: x.doc, at: r(x.at, `pulse ${x.doc}`) })), feeds: p.feeds.map((a, i) => r(a, `feed ${i + 1}`)), ...courseBand(p, R, fail, 'PileChat'),
      };
      for (const x of pileProblems(out, spec.expect?.docs ? { docs: spec.expect.docs.map((e, i) => ({ at: r(e.at, `expect docs ${i + 1}`), count: e.count })) } : undefined)) fail(`PileChat: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WindowBar': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `WindowBar ${l}`), z = p.size;
      const out: WindowBarProps = {
        title: { text: p.title.text, at: r(p.title.at, 'title') }, ...(p.label ? { label: p.label } : {}), parts: p.parts.map((x) => ({ ...x, at: r(x.at, `part "${x.name}"`) })), groups: { you: { text: p.groups.you.text, at: r(p.groups.you.at, 'group you') }, model: { text: p.groups.model.text, at: r(p.groups.model.at, 'group model') } },
        ...(z ? { size: { at: r(z.at, 'size'), tokens: z.tokens, words: { count: z.words.count, at: r(z.words.at, 'size words') }, books: { count: z.books.count, text: z.books.text, at: r(z.books.at, 'size books') }, used: { text: z.used.text, share: z.used.share, at: r(z.used.at, 'size used') } } } : {}),
        pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), ...courseBand(p, R, fail, 'WindowBar'),
      };
      for (const x of windowBarProblems(out, spec.expect)) fail(`WindowBar: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WindowLanes': {
      const p = spec.props;
      const lane = (l: (typeof p.lanes)[number], i: number): Lane => { const r = (a: Anchor, w: string) => R(a, `WindowLanes lane ${i + 1} ${w}`); return { title: l.title, at: r(l.at, 'at'), request: l.request, requestAt: r(l.request_at, 'request_at'), requestName: l.request_name, ...(l.answer ? { answer: { at: r(l.answer.at, 'answer'), edgeAt: r(l.answer.edge_at, 'answer edge_at'), text: l.answer.text } } : {}), ...(l.fail_at !== undefined ? { failAt: r(l.fail_at, 'fail_at') } : {}), card: { key: l.card.key, value: l.card.value, at: r(l.card.at, 'card'), is: l.card.is }, pulses: l.pulses.map((a, j) => r(a, `pulse ${j + 1}`)), ...(l.measure ? { measure: { at: r(l.measure.at, 'measure'), text: l.measure.text } } : {}) }; };
      const out: WindowLanesProps = { frame: p.frame, lanes: [lane(p.lanes[0], 0), lane(p.lanes[1], 1)], ...courseBand(p, R, fail, 'WindowLanes') };
      for (const x of lanesProblems(out)) fail(`WindowLanes: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RoutePlan': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `RoutePlan ${l}`);
      const out: RoutePlanProps = {
        shop: p.shop, vansAt: r(p.vans_at, 'vans_at'), stopsAt: r(p.stops_at, 'stops_at'), morningAt: r(p.morning_at, 'morning_at'), panels: p.panels.map((x, i) => ({ name: x.name, seconds: x.seconds, askAt: r(x.ask_at, `map ${i + 1} ask_at`), at: r(x.at, `map ${i + 1}`), plan: x.plan, markAt: r(x.mark_at, `map ${i + 1} mark_at`) })),
        ...(p.settings ? { settings: { at: r(p.settings.at, 'settings'), values: p.settings.values } } : {}), ...(p.redo ? { redo: { from: levelNo(p.redo.from), to: levelNo(p.redo.to), turnAt: r(p.redo.turn_at, 'redo turn_at'), at: r(p.redo.at, 'redo'), markAt: r(p.redo.mark_at, 'redo mark_at') } } : {}), ...(p.label ? { label: p.label } : {}), ...courseBand(p, R, fail, 'RoutePlan'),
      };
      for (const x of routeProblems(out)) fail(`RoutePlan: ${x}`);
      spec.expect?.clash?.forEach((e, i) => { const is = out.panels[i] ? clashVan(PLANS[out.panels[i].plan]) >= 0 : undefined; if (is !== e) fail(`RoutePlan: expect clash: map ${i + 1} ${e}, it is ${is}`); });
      return out as unknown as Record<string, unknown>;
    }
    case 'ScratchPaper': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ScratchPaper ${l}`), opt = (a: Anchor | undefined, l: string) => (a !== undefined ? r(a, l) : undefined);
      const out: ScratchPaperProps = {
        who: { kind: p.who.kind, name: p.who.name, at: r(p.who.at, 'who'), ...(p.who.then ? { then: { kind: p.who.then.kind, name: p.who.then.name, at: r(p.who.then.at, 'who then') } } : {}) }, asks: p.asks.map((a, i) => ({ text: a.text, at: r(a.at, `ask ${i + 1}`), until: opt(a.until, `ask ${i + 1} until`) })),
        sheets: p.sheets.map((s, i) => ({ name: s.name, nameAt: opt(s.name_at, `sheet ${i + 1} name_at`), at: r(s.at, `sheet ${i + 1}`), outAt: opt(s.out_at, `sheet ${i + 1} out_at`), lines: s.lines.map((l, j) => ({ text: l.text, at: r(l.at, `sheet ${i + 1} line ${j + 1}`), strikeAt: opt(l.strike_at, `sheet ${i + 1} line ${j + 1} strike_at`), okAt: opt(l.ok_at, `sheet ${i + 1} line ${j + 1} ok_at`) })), blankAt: opt(s.blank_at, `sheet ${i + 1} blank_at`), blankText: s.blank_text, ...(s.summary ? { summary: { at: r(s.summary.at, `sheet ${i + 1} summary`), lines: s.summary.lines } } : {}) })),
        answers: p.answers.map((a, i) => { const at = r(a.at, `answer ${i + 1}`); return { text: a.text, at, until: opt(a.until, `answer ${i + 1} until`), pieces: a.pieces, every: a.every, ...(a.is ? { is: a.is, markAt: opt(a.mark_at, `answer ${i + 1} mark_at`) ?? at + 14 } : {}) }; }),
        answerName: p.answer_name, ...(p.answer_name_then ? { answerNameThen: { name: p.answer_name_then.name, at: r(p.answer_name_then.at, 'answer_name_then') } } : {}), ...(p.frame ? { frame: { text: p.frame.text, at: r(p.frame.at, 'frame') } } : {}),
        thinks: p.thinks.map((a, i) => r(a, `think ${i + 1}`)), pulses: p.pulses.map((x, i) => ({ part: x.part, at: r(x.at, `pulse ${i + 1}`) })), ...courseBand(p, R, fail, 'ScratchPaper'),
      };
      for (const x of scratchProblems(out)) fail(`ScratchPaper: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PaperPiles': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PaperPiles ${l}`);
      const out: PaperPilesProps = {
        rows: p.rows.map((x, i) => ({ q: x.q, ...(x.level ? { level: x.level } : {}), mail: x.mail, at: r(x.at, `row ${i + 1}`), sheets: x.sheets, sheetsAt: r(x.sheets_at, `row ${i + 1} sheets_at`), over: x.over, answer: x.answer, answerAt: r(x.answer_at, `row ${i + 1} answer_at`), pulses: x.pulses.map((a, j) => r(a, `row ${i + 1} pulse ${j + 1}`)) })),
        ...(p.bot ? { bot: { name: p.bot.name, at: r(p.bot.at, 'bot'), thinkAt: p.bot.think_at.map((a, i) => r(a, `bot think ${i + 1}`)) } } : {}), ...(p.meters ? { meters: { time: p.meters.time, money: p.meters.money, at: r(p.meters.at, 'meters'), pulses: p.meters.pulses.map((a, i) => r(a, `meters pulse ${i + 1}`)) } } : {}), ...(p.label ? { label: p.label } : {}), ...courseBand(p, R, fail, 'PaperPiles'),
      };
      for (const x of pilesProblems(out, spec.expect)) fail(`PaperPiles: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'EffortDial': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `EffortDial ${l}`);
      const out: DialProps = {
        name: p.name, nameAt: r(p.name_at, 'name_at'), steps: p.steps.map((a, i) => r(a, `step ${i + 1}`)), moves: p.moves.map((m) => ({ to: m.to, at: r(m.at, `move to ${m.to}`) })), ...(p.not ? { not: { text: p.not.text, at: r(p.not.at, 'not'), until: r(p.not.until, 'not until') } } : {}),
        bars: p.bars.map((b) => ({ name: b.name, at: r(b.at, `bar "${b.name}"`) })), says: p.says.map((s) => ({ text: s.text, quote: s.quote, at: r(s.at, `says "${s.text}"`), until: s.until !== undefined ? r(s.until, `says "${s.text}" until`) : 1e6 })), ...courseBand(p, R, fail, 'EffortDial'),
      };
      for (const x of dialProblems(out)) fail(`EffortDial: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BudgetBar': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `BudgetBar ${l}`);
      const out: BudgetBarProps = {
        param: p.param, limit: p.limit, limitAt: r(p.limit_at, 'limit_at'), label: p.label, thinking: { tokens: p.thinking.tokens, at: r(p.thinking.at, 'thinking') }, answer: { tokens: p.answer.tokens, at: r(p.answer.at, 'answer') }, paid: { text: p.paid.text, at: r(p.paid.at, 'paid') },
        small: { limit: p.small.limit, at: r(p.small.at, 'small'), fillAt: r(p.small.fill_at, 'small fill_at'), lostAt: r(p.small.lost_at, 'small lost_at'), reason: p.small.reason }, pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), ...courseBand(p, R, fail, 'BudgetBar'),
      };
      for (const x of budgetProblems(out, spec.expect)) fail(`BudgetBar: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'EffortStairs': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `EffortStairs ${l}`);
      const out: StairsProps = {
        jobs: p.jobs.map((j) => ({ level: j.level, text: j.text, at: r(j.at, `job "${j.text}"`) })), label: p.label, examples: { count: p.examples.count, text: p.examples.text, at: r(p.examples.at, 'examples') },
        runs: p.runs.map((x, i) => ({ level: x.level, at: r(x.at, `run ${i + 1}`), ...(x.check_at !== undefined ? { checkAt: r(x.check_at, `run ${i + 1} check_at`) } : {}), ...(x.good !== undefined ? { good: x.good } : {}), ...(x.verdict ? { verdict: { text: x.verdict.text, at: r(x.verdict.at, `run ${i + 1} verdict`) } } : {}) })), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), ...courseBand(p, R, fail, 'EffortStairs'),
      };
      for (const x of stairsProblems(out)) fail(`EffortStairs: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'VehicleStreet': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `VehicleStreet ${l}`);
      const out: StreetProps = {
        pile: p.pile, pileAt: r(p.pile_at, 'pile_at'), doors: p.doors.map((d) => ({ name: d.name, icon: d.icon, at: r(d.at, `door "${d.name}"`) })), craneAt: r(p.crane_at, 'crane_at'), ...(p.away ? { away: { at: r(p.away.at, 'away'), back: r(p.away.back, 'away back') } } : {}),
        trips: p.trips.map((t, i) => ({ by: t.by, door: t.door - 1, at: r(t.at, `trip ${i + 1}`), land: r(t.land, `trip ${i + 1} land`) })), ...(p.hang ? { hang: { at: r(p.hang.at, 'hang') } } : {}), ...(p.beam ? { beam: { at: r(p.beam.at, 'beam'), land: r(p.beam.land, 'beam land') } } : {}), ...(p.stream ? { stream: { at: r(p.stream.at, 'stream'), every: p.stream.every, count: p.stream.count } } : {}),
        cards: p.cards.map((c) => ({ title: c.title, at: r(c.at, `card "${c.title}"`), right: r(c.right, `card "${c.title}" right`), time: { value: c.time.value, at: r(c.time.at, `card "${c.title}" time`) }, cost: { value: c.cost.value, over: c.cost.over, at: r(c.cost.at, `card "${c.title}" cost`) } })), ...(p.label ? { label: p.label } : {}), ...courseBand(p, R, fail, 'VehicleStreet'),
      };
      for (const x of streetProblems(out, spec.expect?.cheaper !== undefined ? { cheaper: spec.expect.cheaper - 1 } : undefined)) fail(`VehicleStreet: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'VehicleFleet': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `VehicleFleet ${l}`);
      const out: FleetProps = {
        items: p.items.map((x) => ({ kind: x.kind, load: x.load, loadAt: r(x.load_at, `${x.kind} load_at`), name: x.name, at: r(x.at, x.kind), ...(x.model && x.model_at !== undefined ? { model: x.model, modelAt: r(x.model_at, `${x.kind} model_at`) } : {}), ...(x.gist && x.gist_at !== undefined ? { gist: x.gist, gistAt: r(x.gist_at, `${x.kind} gist_at`) } : {}) })),
        claude: p.claude, ...(p.date ? { date: { text: p.date.text, at: r(p.date.at, 'date') } } : {}), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), ...courseBand(p, R, fail, 'VehicleFleet'),
      };
      p.items.forEach((x) => { if ((x.model === undefined) !== (x.model_at === undefined) || (x.gist === undefined) !== (x.gist_at === undefined)) fail(`VehicleFleet: ${x.kind}: model and model_at, gist and gist_at belong together`); });
      for (const x of fleetProblems(out)) fail(`VehicleFleet: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PriceBars': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PriceBars ${l}`), d = p.day;
      const out: PriceProps = {
        rows: p.rows.map((x) => ({ kind: x.kind, name: x.name, input: x.input, output: x.output, from: x.from, at: r(x.at, `row "${x.name}"`) })), unit: p.unit, date: { text: p.date.text, at: r(p.date.at, 'date'), pulses: p.date.pulses.map((a, i) => r(a, `date pulse ${i + 1}`)) }, outputAt: r(p.output_at, 'output_at'), factor: { at: r(p.factor.at, 'factor'), over: p.factor.over },
        day: { oneAt: r(d.one_at, 'day one_at'), manyAt: r(d.many_at, 'day many_at'), until: r(d.until, 'day until'), questions: d.questions, tokens: d.tokens, label: d.label }, ...courseBand(p, R, fail, 'PriceBars'),
      };
      for (const x of priceProblems(out, spec.expect)) fail(`PriceBars: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreeCorners': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ThreeCorners ${l}`), corner = (id: 'quality' | 'speed' | 'cost') => ({ name: p[id].name, q: p[id].q, at: r(p[id].at, id), qAt: r(p[id].q_at, `${id} q_at`) });
      const out: CornersProps = { center: p.center, askAt: r(p.ask_at, 'ask_at'), corners: { quality: corner('quality'), speed: corner('speed'), cost: corner('cost') }, decideAt: r(p.decide_at, 'decide_at'), jobs: p.jobs.map((j) => ({ text: j.text, corner: j.corner, at: r(j.at, `job "${j.text}"`), land: r(j.land, `job "${j.text}" land`) })), ...courseBand(p, R, fail, 'ThreeCorners') };
      for (const x of cornersProblems(out)) fail(`ThreeCorners: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RuleGate': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `RuleGate ${l}`);
      const out: GateProps = { gateAt: r(p.gate_at, 'gate_at'), sign: p.sign, signAt: r(p.sign_at, 'sign_at'), rule: p.rule, ruleAt: r(p.rule_at, 'rule_at'), names: p.names, arriveAt: r(p.arrive_at, 'arrive_at'), stops: [r(p.stops[0], 'stop 1'), r(p.stops[1], 'stop 2')], passAt: r(p.pass_at, 'pass_at'), later: { text: p.later.text, at: r(p.later.at, 'later') }, label: p.label, ...courseBand(p, R, fail, 'RuleGate') };
      for (const x of gateProblems(out)) fail(`RuleGate: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoStarts': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TwoStarts ${l}`), d = p.dial;
      const out: StartsProps = {
        ends: p.ends, paths: p.paths.map((x, i) => ({ when: x.when, whenAt: r(x.when_at, `path ${i + 1}`), then: x.then, thenAt: r(x.then_at, `path ${i + 1} then`), until: r(x.until, `path ${i + 1} until`) })), moves: p.moves.map((m, i) => ({ to: m.to - 1, at: r(m.at, `move ${i + 1}`), fresh: m.fresh || i === 0 })), marks: p.marks.map((m, i) => ({ is: m.is, at: r(m.at, `mark ${i + 1}`), until: r(m.until, `mark ${i + 1} until`) })),
        ...(d ? { dial: { at: r(d.at, 'dial'), from: d.from, to: d.to, turnAt: r(d.turn_at, 'dial turn_at'), ...(d.ghost ? { ghost: { to: d.ghost.to - 1, at: r(d.ghost.at, 'dial ghost') } } : {}) } } : {}), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), ...courseBand(p, R, fail, 'TwoStarts'),
      };
      for (const x of startsProblems(out)) fail(`TwoStarts: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ModelTest': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ModelTest ${l}`), side = (s: typeof p.sides[number]): TestSide => ({ name: s.name, kind: s.kind, at: r(s.at, `"${s.name}"`), runAt: r(s.run_at, `"${s.name}" run_at`), over: s.over, wrong: s.wrong, ...(s.time !== undefined ? { time: s.time } : {}), ...(s.cost !== undefined ? { cost: s.cost } : {}), ...(s.gone ? { gone: { text: s.gone.text, at: r(s.gone.at, `"${s.name}" gone`) } } : {}) });
      const out: TestProps = {
        ...(p.few ? { few: { at: r(p.few.at, 'few'), ask: p.few.ask, tickAt: r(p.few.tick_at, 'few tick_at'), happyAt: r(p.few.happy_at, 'few happy_at'), noAt: r(p.few.no_at, 'few no_at'), mark: p.few.mark } } : {}), ...(p.collect ? { collect: { at: r(p.collect.at, 'collect'), text: p.collect.text, answersAt: r(p.collect.answers_at, 'collect answers_at'), answers: p.collect.answers } } : {}), sides: [side(p.sides[0]), side(p.sides[1])], rows: p.rows, countAt: r(p.count_at, 'count_at'),
        ...(p.meters ? { meters: { timeAt: r(p.meters.time_at, 'time_at'), costAt: r(p.meters.cost_at, 'cost_at') } } : {}), ...(p.flag ? { flag: { row: p.flag.row - 1, at: r(p.flag.at, 'flag'), text: p.flag.text } } : {}), ...(p.winner ? { winner: { side: p.winner.side - 1, at: r(p.winner.at, 'winner'), text: p.winner.text } } : {}), pulses: p.pulses.map((a, i) => r(a, `pulse ${i + 1}`)), label: p.label, ...courseBand(p, R, fail, 'ModelTest'),
      };
      for (const x of testProblems(out, spec.expect)) fail(`ModelTest: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PromptBill': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PromptBill ${l}`), o = <K extends string>(k: K, a: Anchor | undefined, l: string) => (a === undefined ? {} : { [k]: r(a, l) }) as { [x in K]?: number };
      const out: PromptBillProps = {
        sheetAt: r(p.sheet_at, 'sheet_at'), line: { cover: p.line.cover, text: p.line.text, seconds: p.line.seconds, coverUntil: r(p.line.cover_until, 'line cover_until'), hotAt: r(p.line.hot_at, 'line hot_at'), ...o('failAt', p.line.fail_at, 'line fail_at'), ...o('moveAt', p.line.move_at, 'line move_at') },
        handbook: { text: p.handbook.text, ...o('okAt', p.handbook.ok_at, 'handbook ok_at'), ...(p.handbook.ok_text ? { okText: p.handbook.ok_text } : {}), pulses: p.handbook.pulses.map((a, i) => r(a, `handbook pulse ${i + 1}`)) }, questions: p.questions.map((q) => ({ text: q.text, at: r(q.at, `question "${q.text}"`) })), sends: p.sends.map((a, i) => r(a, `send ${i + 1}`)), ...(p.claude ? { claude: { at: r(p.claude.at, 'claude'), until: r(p.claude.until, 'claude until') } } : {}),
        toggle: { text: p.toggle.text, at: r(p.toggle.at, 'toggle'), onAt: r(p.toggle.on_at, 'toggle on_at'), ...o('okAt', p.toggle.ok_at, 'toggle ok_at') }, ...(p.note ? { note: { text: p.note.text, at: r(p.note.at, 'note') } } : {}),
        slips: p.slips.map((s) => ({ name: s.name, cents: s.cents, at: r(s.at, `bill "${s.name}"`), ...(s.from !== undefined ? { from: s.from } : {}), ...o('countAt', s.count_at, `bill "${s.name}" count_at`), ...(s.was ? { was: s.was } : {}), ...(s.is ? { is: s.is } : {}) })), label: p.label, ...(p.smile ? { smile: { at: r(p.smile.at, 'smile'), happyAt: r(p.smile.happy_at, 'smile happy_at') } } : {}), ...courseBand(p, R, fail, 'PromptBill'),
      };
      for (const x of promptBillProblems(out, spec.expect)) fail(`PromptBill: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'GradeDesk': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `GradeDesk ${l}`), named = (x: typeof p.pile, l: string) => ({ name: x.name, at: r(x.at, l), ...(x.then ? { then: { name: x.then.name, at: r(x.then.at, `${l} then`) } } : {}) }), a = p.first, o = p.once;
      const out: GradeDeskProps = {
        count: p.count, pile: named(p.pile, 'pile'), book: named(p.book, 'book'), helper: named(p.helper, 'helper'), readText: p.read_text, first: { openAt: r(a.open_at, 'first open_at'), readAt: r(a.read_at, 'first read_at'), readTo: r(a.read_to, 'first read_to'), gradeAt: r(a.grade_at, 'first grade_at'), closeAt: r(a.close_at, 'first close_at') }, again: { at: r(p.again.at, 'again'), over: p.again.over }, noAt: r(p.no_at, 'no_at'),
        once: { openAt: r(o.open_at, 'once open_at'), readAt: r(o.read_at, 'once read_at'), readTo: r(o.read_to, 'once read_to'), gradeAt: r(o.grade_at, 'once grade_at'), every: o.every, ...(o.stay ? { stay: { text: o.stay.text, at: r(o.stay.at, 'once stay') } } : {}) }, ...(p.keep ? { keep: { text: p.keep.text, at: r(p.keep.at, 'keep') } } : {}), ...(p.next ? { next: { at: r(p.next.at, 'next'), sameAt: r(p.next.same_at, 'next same_at'), goAt: r(p.next.go_at, 'next go_at') } } : {}), gains: p.gains.map((g) => ({ text: g.text, at: r(g.at, `gain "${g.text}"`) })), ...courseBand(p, R, fail, 'GradeDesk'),
      };
      for (const x of gradeProblems(out)) fail(`GradeDesk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CacheCoins': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `CacheCoins ${l}`);
      const out: CoinsProps = {
        price: p.price, write: p.write, read: p.read, count: p.count, names: p.names, oneAt: r(p.one_at, 'one_at'), restAt: r(p.rest_at, 'rest_at'), totalAt: r(p.total_at, 'total_at'), cacheAt: r(p.cache_at, 'cache_at'), writeAt: r(p.write_at, 'write_at'), extraAt: r(p.extra_at, 'extra_at'), readAt: r(p.read_at, 'read_at'), readRestAt: r(p.read_rest_at, 'read_rest_at'), cachedAt: r(p.cached_at, 'cached_at'),
        ...(p.compare_at !== undefined ? { compareAt: r(p.compare_at, 'compare_at') } : {}), ...(p.note ? { note: { text: p.note.text, at: r(p.note.at, 'note'), until: r(p.note.until, 'note until') } } : {}), hot: p.hot.map((a, i) => r(a, `hot ${i + 1}`)), ...(p.alone ? { alone: { at: r(p.alone.at, 'alone'), worseAt: r(p.alone.worse_at, 'alone worse_at') } } : {}), words: p.words, label: p.label, ...courseBand(p, R, fail, 'CacheCoins'),
      };
      for (const x of coinsProblems(out, spec.expect)) fail(`CacheCoins: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PromptMatch': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PromptMatch ${l}`), k = p.copies;
      const out: MatchProps = {
        names: p.names, rows: p.rows.map((x) => ({ id: x.id, icon: x.icon, a: x.a, b: x.b ?? x.a, tall: x.tall, ...(x.a_at !== undefined ? { aAt: r(x.a_at, `row "${x.id}" a_at`) } : {}), ...(x.b_at !== undefined ? { bAt: r(x.b_at, `row "${x.id}" b_at`) } : {}), hot: x.hot.map((a, i) => r(a, `row "${x.id}" hot ${i + 1}`)), ...(x.ok_at !== undefined ? { okAt: r(x.ok_at, `row "${x.id}" ok_at`) } : {}) })), after: p.after,
        startAt: r(p.start_at, 'start_at'), exactAt: p.exact_at.map((a, i) => r(a, `exact ${i + 1}`)), diffAt: r(p.diff_at, 'diff_at'), deadAt: r(p.dead_at, 'dead_at'), deadText: p.dead_text, copies: { title: k.title, at: k.at.map((a, i) => r(a, `copy ${i + 1}`)), extra: { text: k.extra.text, at: r(k.extra.at, 'copies extra') }, read: { text: k.read.text, at: r(k.read.at, 'copies read') } }, moveAt: r(p.move_at, 'move_at'), good: { text: p.good.text, at: r(p.good.at, 'good') }, ...courseBand(p, R, fail, 'PromptMatch'),
      };
      for (const x of matchProblems(out, spec.expect)) fail(`PromptMatch: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CacheClock': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `CacheClock ${l}`);
      const out: ClockProps = { book: p.book, minutes: p.minutes, at: r(p.at, 'at'), runAt: r(p.run_at, 'run_at'), speed: p.speed, uses: p.uses.map((a, i) => r(a, `use ${i + 1}`)), long: { text: p.long.text, at: r(p.long.at, 'long') }, short: `${p.minutes} minutes`, cost: { text: p.cost.text, values: p.cost.values, at: r(p.cost.at, 'cost') }, ...courseBand(p, R, fail, 'CacheClock') };
      for (const x of cacheClockProblems(out, R('scene_end', 'CacheClock end'))) fail(`CacheClock: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'UsageMeter': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `UsageMeter ${l}`), col = (x: typeof p.cols[number]) => ({ field: x.field, name: x.name, at: r(x.at, `"${x.name}"`) });
      const out: UsageProps = { title: p.title, titleAt: r(p.title_at, 'title_at'), cols: [col(p.cols[0]), col(p.cols[1])], tokens: p.tokens, requests: p.requests, writeAt: r(p.write_at, 'write_at'), readAt: r(p.read_at, 'read_at'), ...(p.stuck ? { stuck: { at: r(p.stuck.at, 'stuck'), failAt: r(p.stuck.fail_at, 'stuck fail_at'), text: p.stuck.text, textAt: r(p.stuck.text_at, 'stuck text_at') } } : {}), ...(p.foot ? { foot: p.foot } : {}), label: p.label, ...courseBand(p, R, fail, 'UsageMeter') };
      for (const x of usageProblems(out)) fail(`UsageMeter: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BatchTray': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `BatchTray ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), h = (x: typeof p.hours.most, l: string) => ({ hours: x.hours, text: x.text, at: r(x.at, l) });
      const out: TrayProps = { sky: { at: r(p.sky.at, 'sky') }, hurry: t(p.hurry, 'hurry'), chair: t(p.chair, 'chair'), pile: { count: p.pile.count, ...t(p.pile, 'pile') }, due: t(p.due, 'due'), tray: t(p.tray, 'tray'), dropAt: r(p.drop_at, 'drop_at'), later: t(p.later, 'later'), half: { at: r(p.half.at, 'half'), normal: p.half.normal, batch: p.half.batch, label: p.half.label }, hours: { at: r(p.hours.at, 'hours'), most: h(p.hours.most, 'hours most'), max: h(p.hours.max, 'hours max') }, ...courseBand(p, R, fail, 'BatchTray') };
      for (const x of trayProblems(out)) fail(`BatchTray: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BatchMatch': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `BatchMatch ${l}`), q = (x: { text: string; then: string; at: Anchor }, l: string) => ({ text: x.text, then: x.then, at: r(x.at, l) });
      const out: BatchMatchProps = { heads: p.heads, items: p.items, back: p.back.map((n) => n - 1), backAt: r(p.back_at, 'back_at'), every: p.every, idAt: r(p.id_at, 'id_at'), matchAt: r(p.match_at, 'match_at'), homeAt: r(p.home_at, 'home_at'), ...(p.wait ? { wait: { at: r(p.wait.at, 'wait'), now: q(p.wait.now, 'wait now'), later: q(p.wait.later, 'wait later') } } : {}), ...courseBand(p, R, fail, 'BatchMatch') };
      for (const x of batchMatchProblems(out)) fail(`BatchMatch: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HotelChat': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `HotelChat ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) });
      const out: HotelChatProps = {
        sign: p.sign, title: p.title, ...(p.claude ? { claude: t(p.claude, 'claude') } : {}), ...(p.panel_at !== undefined ? { panelAt: r(p.panel_at, 'panel_at') } : {}), ...(p.week ? { week: { title: p.week.title, at: r(p.week.at, 'week'), over: p.week.over, checks: p.week.checks.map((x) => t(x, `check "${x.text}"`)), until: r(p.week.until, 'week until') } } : {}), darkAt: r(p.dark_at, 'dark_at'), ...(p.live ? { live: t(p.live, 'live') } : {}),
        guests: p.guests.map((g) => ({ name: g.name, hair: g.hair, tone: g.tone, room: g.room - 1, at: r(g.at, `guest ${g.name}`), ...(g.plate ? { plate: t(g.plate, `plate ${g.name}`) } : {}), ...(g.happy_at !== undefined ? { happyAt: r(g.happy_at, `${g.name} happy_at`) } : {}) })),
        messages: p.messages.map((m, i) => ({ from: m.from, text: m.text, at: r(m.at, `message ${i + 1}`), ...(m.fail_at !== undefined ? { failAt: r(m.fail_at, `message ${i + 1} fail_at`) } : {}), ...(m.ok_at !== undefined ? { okAt: r(m.ok_at, `message ${i + 1} ok_at`) } : {}), pulses: m.pulses.map((a, j) => r(a, `message ${i + 1} pulse ${j + 1}`)) })),
        ...(p.leak ? { leak: { message: p.leak.message - 1, guest: p.leak.guest - 1, at: r(p.leak.at, 'leak') } } : {}), ...(p.fix ? { fix: { was: p.fix.was, now: p.fix.now, at: r(p.fix.at, 'fix') } } : {}), ...(p.morning_at !== undefined ? { morningAt: r(p.morning_at, 'morning_at') } : {}), ...courseBand(p, R, fail, 'HotelChat'),
      };
      for (const x of hotelProblems(out)) fail(`HotelChat: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FrontDesk': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `FrontDesk ${l}`), named = (x: typeof p.clerk, l: string) => ({ name: x.name, at: r(x.at, l), ...(x.then ? { then: { name: x.then.name, at: r(x.then.at, `${l} then`) } } : {}) }), o = <K extends string>(k: K, a: Anchor | undefined, l: string) => (a === undefined ? {} : { [k]: r(a, l) }) as { [x in K]?: number };
      const out: FrontDeskProps = {
        clerk: named(p.clerk, 'clerk'), shelf: named(p.shelf, 'shelf'), paper: named(p.paper, 'paper'), memory: { text: p.memory.text, shows: p.memory.shows.map((m, i) => ({ at: r(m.at, `memory ${i + 1}`), until: r(m.until, `memory ${i + 1} until`) })) }, folders: p.folders.map((x) => ({ name: x.name, tone: x.tone, hair: x.hair, at: r(x.at, `folder ${x.name}`) })),
        visits: p.visits.map((v, i) => { const l = `visit ${i + 1}`; return { folder: v.folder - 1, at: r(v.at, l), takeAt: r(v.take_at, `${l} take_at`), openAt: r(v.open_at, `${l} open_at`), ...o('readAt', v.read_at, `${l} read_at`), ...(v.ask ? { ask: { text: v.ask.text, at: r(v.ask.at, `${l} ask`) } } : {}), ...(v.answer ? { answer: { text: v.answer.text, at: r(v.answer.at, `${l} answer`) } } : {}), ...o('writeAt', v.write_at, `${l} write_at`), backAt: r(v.back_at, `${l} back_at`), leaveAt: r(v.leave_at, `${l} leave_at`) }; }),
        ...(p.own ? { own: { at: r(p.own.at, 'own'), pulses: p.own.pulses.map((a, i) => r(a, `own pulse ${i + 1}`)) } } : {}), ...courseBand(p, R, fail, 'FrontDesk'),
      };
      for (const x of frontDeskProblems(out)) fail(`FrontDesk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TurnLoop': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TurnLoop ${l}`);
      const out: TurnLoopProps = { at: r(p.at, 'at'), pages: p.pages, steps: p.steps.map((s) => ({ icon: s.icon, text: s.text, at: r(s.at, `"${s.text}"`) })), ...(p.next ? { next: { text: p.next.text, at: r(p.next.at, 'next') } } : {}), ...courseBand(p, R, fail, 'TurnLoop') };
      for (const x of loopProblems(out)) fail(`TurnLoop: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WholeReply': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `WholeReply ${l}`);
      const out: WholeReplyProps = { title: p.title, folder: p.folder, blocks: p.blocks.map((b) => ({ type: b.type, text: b.text, pulses: b.pulses.map((a, i) => r(a, `"${b.type}" pulse ${i + 1}`)) })), only: { block: p.only.block - 1, at: r(p.only.at, 'only'), failAt: r(p.only.fail_at, 'only fail_at') }, all: { at: r(p.all.at, 'all'), okAt: r(p.all.ok_at, 'all ok_at') }, ...courseBand(p, R, fail, 'WholeReply') };
      for (const x of wholeProblems(out)) fail(`WholeReply: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SharedFolder': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `SharedFolder ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), who = (x: typeof p.people[number]) => ({ name: x.name, hair: x.hair, tone: x.tone, at: r(x.at, x.name) });
      const out: SharedFolderProps = {
        code: t(p.code, 'code'), ...(p.for_all ? { forAll: t(p.for_all, 'for_all') } : {}), people: [who(p.people[0]), who(p.people[1])], first: { at: r(p.first.at, 'first'), until: r(p.first.until, 'first until'), ...(p.first.says ? { says: t(p.first.says, 'first says') } : {}) }, alone: { name: p.alone.name, at: r(p.alone.at, 'alone'), note: t(p.alone.note, 'alone note'), okAt: r(p.alone.ok_at, 'alone ok_at'), until: r(p.alone.until, 'alone until') }, notes: p.notes.map((n) => ({ who: (n.who - 1) as 0 | 1, text: n.text, at: r(n.at, `note "${n.text}"`) })),
        read: { at: r(p.read.at, 'read'), over: p.read.over }, answer: { text: p.answer.text, at: r(p.answer.at, 'answer'), failAt: r(p.answer.fail_at, 'answer fail_at'), until: r(p.answer.until, 'answer until') }, ...(p.one ? { one: t(p.one, 'one') } : {}), ...(p.not ? { not: { text: p.not.text, at: r(p.not.at, 'not'), strikeAt: r(p.not.strike_at, 'not strike_at') } } : {}), splitAt: r(p.split_at, 'split_at'), check: { text: p.check.text, at: r(p.check.at, 'check'), okAt: r(p.check.ok_at, 'check ok_at') }, ...courseBand(p, R, fail, 'SharedFolder'),
      };
      for (const x of sharedProblems(out, spec.expect)) fail(`SharedFolder: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PageStacks': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PageStacks ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), s = p.second;
      const out: PageStacksProps = {
        count: p.count, each: p.each, at: r(p.at, 'at'), ...(p.intro ? { intro: { growAt: r(p.intro.grow_at, 'intro grow_at'), unit: p.intro.unit, unitAt: r(p.intro.unit_at, 'intro unit_at') } } : {}), firstAt: r(p.first_at, 'first_at'), second: { q: r(s.q, 'second q'), a: r(s.a, 'second a'), next: r(s.next, 'second next'), sumAt: r(s.sum_at, 'second sum_at') }, third: { at: r(p.third.at, 'third'), sumAt: r(p.third.sum_at, 'third sum_at') }, restAt: r(p.rest_at, 'rest_at'), over: p.over, typed: t(p.typed, 'typed'), read: t(p.read, 'read'), label: p.label,
        ...(p.travel !== undefined ? { travel: r(p.travel, 'travel') } : {}), ...(p.cache ? { cache: t(p.cache, 'cache') } : {}), ...(p.fold ? { fold: { at: r(p.fold.at, 'fold'), keep: p.fold.keep, part: p.fold.part, old: p.fold.old, oldAt: r(p.fold.old_at, 'fold old_at'), ...(p.fold.news !== undefined ? { news: p.fold.news } : {}), ...(p.fold.news_at !== undefined ? { newsAt: r(p.fold.news_at, 'fold news_at') } : {}), ...(p.fold.by ? { by: t(p.fold.by, 'fold by') } : {}) } } : {}), ...courseBand(p, R, fail, 'PageStacks'),
      };
      for (const x of stacksProblems(out, spec.expect)) fail(`PageStacks: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'StreamChat': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `StreamChat ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) });
      const out: StreamChatProps = {
        title: p.title, ...(p.claude ? { claude: p.claude } : {}),
        people: p.people.map((x) => ({ name: x.name, hair: x.hair, tone: x.tone, at: r(x.at, x.name), ...(x.until !== undefined ? { until: r(x.until, `${x.name} until`) } : {}), moods: x.moods.map((m, i) => ({ at: r(m.at, `${x.name} mood ${i + 1}`), happy: m.happy })), ...(x.friends ? { friends: { at: r(x.friends.at, 'friends'), ...(x.friends.until !== undefined ? { until: r(x.friends.until, 'friends until') } : {}) } } : {}), ...(x.says ? { says: { text: x.says.text, at: r(x.says.at, `${x.name} says`), until: r(x.says.until, `${x.name} says until`) } } : {}) })),
        ...(p.toggle ? { toggle: { text: p.toggle.text, at: r(p.toggle.at, 'toggle'), onAt: r(p.toggle.on_at, 'toggle on_at'), until: r(p.toggle.until, 'toggle until') } } : {}),
        ...(p.card ? { card: { ...(p.card.title ? { title: p.card.title } : {}), at: r(p.card.at, 'card'), ...(p.card.until !== undefined ? { until: r(p.card.until, 'card until') } : {}), rows: p.card.rows.map((x) => { const at = r(x.at, `row "${x.key}"`); return { key: x.key, value: x.value, at, valueAt: x.value_at !== undefined ? r(x.value_at, `row "${x.key}" value_at`) : at, is: x.is }; }) } } : {}),
        acts: p.acts.map((a, i) => {
          const l = `act ${i + 1}`, o = (k: string, v: Anchor | undefined) => (v === undefined ? {} : { [k]: r(v, `${l} ${k}`) });
          return {
            at: r(a.at, l), ...o('until', a.until), ...(a.photo ? { photo: true } : {}), ask: t(a.ask, `${l} ask`), ...(a.clock ? { clock: { at: r(a.clock.at, `${l} clock`), marks: a.clock.marks.map((m) => ({ s: m.s, at: r(m.at, `${l} ${m.s} s`) })), until: r(a.clock.until, `${l} clock until`) } } : {}),
            answer: { text: a.answer.text, at: r(a.answer.at, `${l} answer`), over: a.answer.over, ...(a.answer.cut ? { cut: a.answer.cut } : {}), ...(a.answer.fail_at !== undefined ? { failAt: r(a.answer.fail_at, `${l} fail_at`) } : {}) }, ...o('closeAt', a.close_at), ...(a.label ? { label: t(a.label, `${l} label`) } : {}),
            ...(a.button ? { button: { text: a.button.text, at: r(a.button.at, `${l} button`), pressAt: r(a.button.press_at, `${l} press_at`) } } : {}), ...(a.again ? { again: { at: r(a.again.at, `${l} again`), over: a.again.over } } : {}), ...(a.ok ? { ok: t(a.ok, `${l} ok`) } : {}), ...o('beatAt', a.beat_at),
          };
        }), ...courseBand(p, R, fail, 'StreamChat'),
      };
      for (const x of streamChatProblems(out)) fail(`StreamChat: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MatchRadio': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `MatchRadio ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), named = (x: typeof p.news, l: string) => ({ name: x.name, at: r(x.at, l), then: { name: x.then.name, at: r(x.then.at, `${l} then`) } });
      const out: MatchRadioProps = { news: named(p.news, 'news'), radio: named(p.radio, 'radio'), minutes: p.minutes, result: p.result, calls: p.calls, pieces: p.pieces, runs: p.runs.map((x, i) => ({ at: r(x.at, `run ${i + 1}`), until: r(x.until, `run ${i + 1} until`), claude: x.claude })), ...(p.same ? { same: t(p.same, 'same') } : {}), waiting: t(p.waiting, 'waiting'), listening: t(p.listening, 'listening'), ...(p.hot !== undefined ? { hot: r(p.hot, 'hot') } : {}), ...(p.short ? { short: t(p.short, 'short') } : {}), ...courseBand(p, R, fail, 'MatchRadio') };
      for (const x of matchRadioProblems(out)) fail(`MatchRadio: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoScreens': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TwoScreens ${l}`), scr = (x: typeof p.left, l: string) => ({ name: x.name, run: { at: r(x.at, l), first: x.first, firstAt: r(x.first_at, `${l} first_at`), last: x.last, lastAt: r(x.last_at, `${l} last_at`) } }), k = p.think;
      const out: TwoScreensProps = { label: p.label, labelAt: r(p.label_at, 'label_at'), screens: [scr(p.left, 'left'), scr(p.right, 'right')], rows: p.rows, price: { at: r(p.price.at, 'price'), text: p.price.text, inAt: r(p.price.in_at, 'price in_at'), outAt: r(p.price.out_at, 'price out_at') }, same: p.same.map((a, i) => r(a, `same ${i + 1}`)), hot: p.hot.map((a, i) => r(a, `hot ${i + 1}`)), ...(p.feel_at !== undefined ? { feelAt: r(p.feel_at, 'feel_at') } : {}), ...(k ? { think: { at: r(k.at, 'think'), first: k.first, firstAt: r(k.first_at, 'think first_at'), lastAt: r(k.last_at, 'think last_at'), text: k.text, showAt: r(k.show_at, 'think show_at'), wordsAt: r(k.words_at, 'think words_at') } } : {}), ...courseBand(p, R, fail, 'TwoScreens') };
      for (const x of screensProblems(out, spec.expect)) fail(`TwoScreens: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TaxiRide': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TaxiRide ${l}`), o = (k: string, v: Anchor | undefined, l = k) => (v === undefined ? {} : { [k]: r(v, l) }), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), M = p.meter, P = p.panel, Q = p.paper;
      const out: TaxiRideProps = {
        roof: { name: p.roof.name, ...(p.roof.then ? { then: { name: p.roof.then.name, at: r(p.roof.then.at, 'roof then') } } : {}) }, ...o('claudeAt', p.claude_at), rider: p.rider, start: p.start,
        stops: p.stops.map((s, i): RideStop => { const l = `stop ${i + 1}`; return { place: s.place, at: r(s.at, l), ...(s.text ? { text: s.text } : {}), ...(s.sub ? { sub: s.sub } : {}), ...o('litAt', s.lit_at, `${l} lit_at`), ...(s.name ? { name: { ...t(s.name, `${l} name`), mono: s.name.mono, ...o('coveredAt', s.name.covered_at, `${l} covered_at`) } } : {}), ...(s.then ? { then: { ...t(s.then, `${l} then`), mono: s.then.mono } } : {}), ...(s.gist ? { gist: t(s.gist, `${l} gist`) } : {}), ...(s.gist_then ? { gistThen: t(s.gist_then, `${l} gist_then`) } : {}), ...(s.plate_at !== undefined ? { plateSlot: s.plate_at } : {}), ...(s.is ? { is: { is: s.is.is, at: r(s.is.at, `${l} is`) } } : {}), ...o('openAt', s.open_at, `${l} open_at`), ...o('okAt', s.ok_at, `${l} ok_at`), ...o('plateUntil', s.plate_until, `${l} plate_until`), pulses: s.pulses.map((a, j) => r(a, `${l} pulse ${j + 1}`)) }; }),
        moves: p.moves.map((m, i) => ({ at: r(m.at, `move ${i + 1}`), until: r(m.until, `move ${i + 1} until`), to: m.to, ...(m.from !== undefined ? { from: m.from } : {}), spend: m.spend })), looks: p.looks.map((x, i) => ({ at: r(x.at, `look ${i + 1}`), until: r(x.until, `look ${i + 1} until`), ask: x.ask })), camera: p.camera.map((k, i) => ({ at: r(k.at, `camera ${i + 1}`), on: k.on, zoom: k.on === 'all' ? 1 : k.zoom })),
        ...(M ? { meter: { label: M.label, ...(M.note ? { note: M.note } : {}), limit: M.limit, at: r(M.at, 'meter'), ...(M.raise ? { raise: { to: M.raise.to, at: r(M.raise.at, 'meter raise') } } : {}), pulses: M.pulses.map((a, i) => r(a, `meter pulse ${i + 1}`)) } } : {}),
        says: p.says.map((s) => ({ by: s.by, text: s.text, at: r(s.at, `"${s.text}"`), until: r(s.until, `"${s.text}" until`), ...(s.rounds ? { rounds: s.rounds } : {}) })), hands: p.hands.map((h) => ({ text: h.text, at: r(h.at, `card "${h.text}"`), land: r(h.land, `card "${h.text}" land`), from: h.from, to: h.to })),
        ...(P ? { panel: { title: P.title, at: r(P.at, 'panel'), rows: P.rows.map((x) => ({ key: x.key, value: x.value, at: r(x.at, `row "${x.key}"`), is: x.is })), ...(P.screen ? { screen: { title: P.screen.title, at: r(P.screen.at, 'screen'), states: P.screen.states.map((x, i) => ({ ...(x.title ? { title: x.title } : {}), text: x.text, at: r(x.at, `screen state ${i + 1}`), is: x.is })) } } : {}) } } : {}),
        ...(Q ? { paper: { code: Q.code, at: r(Q.at, 'paper'), ...o('until', Q.until, 'paper until'), text: Q.text, writeAt: r(Q.write_at, 'paper write_at'), mark: Q.mark, hitAt: r(Q.hit_at, 'paper hit_at') } } : {}), ...courseBand(p, R, fail, 'TaxiRide'),
      };
      if (out.panel && out.stops.length !== 1) fail('TaxiRide: the panel needs the right half, so there is only one stop');
      for (const x of taxiProblems(out, spec.expect)) fail(`TaxiRide: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ContractStory': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ContractStory ${l}`), o = (k: string, v: Anchor | undefined, l = k) => (v === undefined ? {} : { [k]: r(v, l) }), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), K = p.contract;
      const out: ContractStoryProps = {
        person: { name: p.person.name, hair: p.person.hair, tone: p.person.tone, moods: p.person.moods.map((m, i) => ({ at: r(m.at, `mood ${i + 1}`), happy: m.happy })) }, contract: { title: K.title, at: r(K.at, 'contract'), ...o('growAt', K.grow_at), ...o('signAt', K.sign_at), ...o('unsignAt', K.unsign_at), fee: { text: K.fee.text, value: K.fee.value, at: r(K.fee.at, 'fee') }, ...o('readAt', K.read_at) }, app: { title: p.app.title, claude: p.app.claude, at: r(p.app.at, 'app'), ...o('askAt', p.app.ask_at) },
        rows: p.rows.map((x) => t(x, `row "${x.text}"`)), ...(p.empty ? { empty: { ...t(p.empty, 'empty'), ...o('until', p.empty.until, 'empty until') } } : {}), ...(p.status ? { status: t(p.status, 'status') } : {}), ...(p.secret ? { secret: { at: r(p.secret.at, 'secret'), pulses: p.secret.pulses.map((a, i) => r(a, `secret pulse ${i + 1}`)), ...(p.secret.open ? { open: t(p.secret.open, 'secret open') } : {}) } } : {}),
        ...(p.warn ? { warn: { text: p.warn.text, at: r(p.warn.at, 'warn'), pulses: p.warn.pulses.map((a, i) => r(a, `warn pulse ${i + 1}`)) } } : {}), ...(p.bill ? { bill: { title: p.bill.title, at: r(p.bill.at, 'bill'), titleAt: r(p.bill.title_at, 'bill title_at'), ...o('zeroAt', p.bill.zero_at) } } : {}), ...courseBand(p, R, fail, 'ContractStory'),
      };
      for (const x of contractProblems(out)) fail(`ContractStory: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PhotoApp': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PhotoApp ${l}`), o = (k: string, v: Anchor | undefined, l = k) => (v === undefined ? {} : { [k]: r(v, l) }), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) }), b = p.box;
      const out: PhotoAppProps = {
        person: { name: p.person.name, hair: p.person.hair, tone: p.person.tone, moods: p.person.moods.map((m, i) => ({ at: r(m.at, `mood ${i + 1}`), happy: m.happy })) }, app: { title: p.app.title, claude: p.app.claude, at: r(p.app.at, 'app'), ...(p.app.live ? { live: t(p.app.live, 'live') } : {}) },
        jobs: p.jobs.map((j, i): PhotoJob => { const l = `picture ${i + 1}`; return { picture: j.picture, at: r(j.at, l), ...o('flash', j.flash, `${l} flash`), ...o('show', j.show, `${l} show`), send: r(j.send, `${l} send`), ...(j.read ? { read: { at: r(j.read.at, `${l} read`), until: r(j.read.until, `${l} read until`) } } : {}), row: { name: j.row.name, text: j.row.text, at: r(j.row.at, `${l} row`), is: j.row.is, isAt: r(j.row.is_at, `${l} row is_at`) }, pulses: j.pulses.map((a, n) => r(a, `${l} pulse ${n + 1}`)) }; }),
        ...(b ? { box: { at: r(b.at, 'box'), pulses: b.pulses.map((a, i) => r(a, `box pulse ${i + 1}`)), ...(b.name ? { name: t(b.name, 'box name') } : {}), ...o('goneAt', b.gone_at, 'box gone_at') } } : {}), ...(p.cup ? { cup: { at: r(p.cup.at, 'cup'), text: p.cup.text, textAt: r(p.cup.text_at, 'cup text_at') } } : {}), ...courseBand(p, R, fail, 'PhotoApp'),
      };
      for (const x of photoProblems(out)) fail(`PhotoApp: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MosaicFloor': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `MosaicFloor ${l}`), m = (x: typeof p.many, l: string) => ({ n: x.n, at: r(x.at, l), name: { text: x.name.text, at: r(x.name.at, `${l} name`) } });
      const out: MosaicFloorProps = { picture: p.picture, many: m(p.many, 'many'), closeAt: r(p.close_at, 'close_at'), ...(p.detail ? { detail: { at: r(p.detail.at, 'detail'), until: r(p.detail.until, 'detail until') } } : {}), few: m(p.few, 'few'), ...courseBand(p, R, fail, 'MosaicFloor') };
      for (const x of mosaicProblems(out, spec.expect)) fail(`MosaicFloor: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PictureTiles': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PictureTiles ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) });
      const out: PictureTilesProps = {
        picture: p.picture, px: p.px, at: r(p.at, 'at'), grid: { at: r(p.grid.at, 'grid'), until: r(p.grid.until, 'grid until') }, tile: { at: r(p.tile.at, 'tile'), size: t(p.tile.size, 'tile size'), name: p.tile.name, nameAt: r(p.tile.name_at, 'tile name_at'), ...(p.tile.then ? { then: t(p.tile.then, 'tile then') } : {}) },
        side: t(p.side, 'side'), count: { at: r(p.count.at, 'count'), until: r(p.count.until, 'count until'), unit: p.count.unit }, ...(p.bill ? { bill: { at: r(p.bill.at, 'bill'), title: p.bill.title, text: p.bill.text, picture: p.bill.picture } } : {}), ...courseBand(p, R, fail, 'PictureTiles'),
      };
      for (const x of tilesProblems(out, spec.expect)) fail(`PictureTiles: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ShrinkPicture': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ShrinkPicture ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) });
      const out: ShrinkPictureProps = {
        picture: p.picture, full: p.full, small: p.small, at: r(p.at, 'at'), press: { name: p.press.name, at: r(p.press.at, 'press'), go: r(p.press.go, 'press go'), ...(p.press.gist ? { gist: t(p.press.gist, 'press gist') } : {}) }, sizeAt: r(p.size_at, 'size_at'), grid: r(p.grid_at, 'grid_at'), countAt: r(p.count_at, 'count_at'),
        lens: { at: r(p.lens.at, 'lens'), mark: r(p.lens.mark_at, 'lens mark_at'), wrong: t(p.lens.wrong, 'lens wrong') }, reply: { text: p.reply.text, at: r(p.reply.at, 'reply'), note: p.reply.note, bad: r(p.reply.bad_at, 'reply bad_at') }, ...courseBand(p, R, fail, 'ShrinkPicture'),
      };
      for (const x of shrinkProblems(out, spec.expect)) fail(`ShrinkPicture: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReadTogether': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ReadTogether ${l}`), t = (x: { text: string; at: Anchor }, l: string) => ({ text: x.text, at: r(x.at, l) });
      const out: ReadTogetherProps = {
        person: p.person, claude: p.claude, cards: p.cards.map((q, i) => { const l = `picture ${i + 1}`; return { picture: q.picture, px: q.px, at: r(q.at, l), label: t(q.label, `${l} label`), ...(q.you ? { you: { ...t(q.you, `${l} you`), is: q.you.is } } : {}), ...(q.claude ? { claude: { ...t(q.claude, `${l} claude`), is: q.claude.is } } : {}), ...(q.fit ? { fit: { at: r(q.fit.at, `${l} fit`), label: q.fit.label } } : {}) }; }),
        ...(p.note ? { note: t(p.note, 'note') } : {}), ...courseBand(p, R, fail, 'ReadTogether'),
      };
      for (const x of readProblems(out)) fail(`ReadTogether: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreeRoads': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `ThreeRoads ${l}`), q = (x: { ask: string; at: Anchor; answer: string; answer_at: Anchor }, l: string) => ({ ask: x.ask, at: r(x.at, l), answer: x.answer, answerAt: r(x.answer_at, `${l} answer_at`) }), L = p.limits;
      const out: ThreeRoadsProps = { app: p.app, request: p.request, picture: p.picture, at: r(p.at, 'at'), roads: p.roads.map((x) => ({ icon: x.icon, type: x.type, name: x.name, at: r(x.at, `road "${x.name}"`) })), ...(p.formats ? { formats: { items: p.formats.items, at: r(p.formats.at, 'formats') } } : {}), ...(L ? { limits: { at: r(L.at, 'limits'), face: q(L.face, 'face'), dots: { count: L.dots.count, ...q(L.dots, 'dots') } } } : {}), ...courseBand(p, R, fail, 'ThreeRoads') };
      for (const x of roadsProblems(out)) fail(`ThreeRoads: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PageLayers': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PageLayers ${l}`), y = (x: (typeof p.layers)[number]) => ({ name: x.name, at: r(x.at, `layer "${x.name}"`), cost: { text: x.cost.text, at: r(x.cost.at, `layer "${x.name}" cost`) }, max: x.max }), K = p.book;
      const out: PageLayersProps = {
        type: { from: p.type.from, to: p.type.to, at: r(p.type.at, 'type'), swap: r(p.type.swap_at, 'type swap_at') }, page: { at: r(p.page.at, 'page'), name: p.page.name }, splitAt: r(p.split_at, 'split_at'), layers: [y(p.layers[0]), y(p.layers[1])], readAt: r(p.read_at, 'read_at'), parts: p.parts.map((x, i) => ({ part: x.part, at: r(x.at, `part ${i + 1}`) })), claude: { name: p.claude.name, at: r(p.claude.at, 'claude') },
        ...(p.ask ? { ask: { text: p.ask.text, at: r(p.ask.at, 'ask'), until: r(p.ask.until, 'ask until') } } : {}), ...(p.pay_at !== undefined ? { pay: { at: r(p.pay_at, 'pay_at') } } : {}), ...(K ? { book: { at: r(K.at, 'book'), pages: K.pages, keep: K.keep, keepAt: r(K.keep_at, 'book keep_at'), name: K.name, goAt: r(K.go_at, 'book go_at') } } : {}), ...courseBand(p, R, fail, 'PageLayers'),
      };
      for (const x of pageProblems(out)) fail(`PageLayers: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CoatCheck': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `CoatCheck ${l}`), n = (x: { name: string; at: Anchor }, l: string) => ({ name: x.name, at: r(x.at, l) }), S = p.slow, u = p.upload, d = p.reads, q = p.stranger;
      const out: CoatCheckProps = {
        app: n(p.app, 'app'), claude: n(p.claude, 'claude'), file: { ...n(p.file, 'file'), ...(p.file.no ? { no: p.file.no } : {}), ...(p.file.ticket ? { ticket: p.file.ticket } : {}) }, ...(S ? { slow: { at: r(S.at, 'slow'), until: r(S.until, 'slow until'), count: S.count, every: S.every, unit: S.unit } } : {}), counter: { at: r(p.counter.at, 'counter'), sign: { text: p.counter.sign.text, at: r(p.counter.sign.at, 'counter sign') } },
        ...(u ? { upload: { at: r(u.at, 'upload'), ticketAt: r(u.ticket_at, 'upload ticket_at'), ticket: u.ticket } } : {}), code: p.code.map((x, i) => ({ text: x.text, at: r(x.at, `code ${i + 1}`), ...(x.until ? { until: r(x.until, `code ${i + 1} until`) } : {}) })), sends: p.sends.map((a, i) => r(a, `request ${i + 1}`)),
        ...(d ? { reads: { title: d.title, ...(d.note ? { note: d.note } : {}), full: 1, hit: d.hit, at: r(d.at, 'reads'), ...(d.cache_at !== undefined ? { cacheAt: r(d.cache_at, 'reads cache_at') } : {}), ...(d.cache_name ? { cacheName: d.cache_name } : {}), big: d.pulses.map((a, i) => r(a, `reads pulse ${i + 1}`)) } } : {}),
        facts: p.facts.map((x) => ({ text: x.text, at: r(x.at, `"${x.text}"`), ...(x.until ? { until: r(x.until, `"${x.text}" until`) } : {}), is: x.is })), ...(q ? { stranger: { at: r(q.at, 'stranger'), name: q.name, ticket: q.ticket, giveAt: r(q.give_at, 'stranger give_at'), badAt: r(q.bad_at, 'stranger bad_at') } } : {}), ...courseBand(p, R, fail, 'CoatCheck'),
      };
      for (const x of coatProblems(out)) fail(`CoatCheck: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BakeryDoor': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `BakeryDoor ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'BakeryDoor') } as BakeryDoorProps;
      for (const x of doorProblems(out)) fail(`BakeryDoor: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ErrorBaskets': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ErrorBaskets ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ErrorBaskets') } as ErrorBasketsProps;
      for (const x of codesProblems(out)) fail(`ErrorBaskets: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LimitBuckets': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LimitBuckets ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LimitBuckets') } as LimitBucketsProps;
      for (const x of bucketProblems(out)) fail(`LimitBuckets: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'DoorCrowd': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `DoorCrowd ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'DoorCrowd') } as DoorCrowdProps;
      for (const x of crowdProblems(out)) fail(`DoorCrowd: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RetryTimes': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RetryTimes ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RetryTimes') } as RetryTimesProps;
      for (const x of timesProblems(out, spec.expect)) fail(`RetryTimes: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SdkCourier': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SdkCourier ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SdkCourier') } as SdkCourierProps;
      for (const x of courierProblems(out)) fail(`SdkCourier: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MonthlyCap': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `MonthlyCap ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'MonthlyCap') } as MonthlyCapProps;
      for (const x of capProblems(out)) fail(`MonthlyCap: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'OutageDay': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `OutageDay ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'OutageDay') } as OutageDayProps;
      for (const x of outageProblems(out, spec.expect)) fail(`OutageDay: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ShopRefund': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ShopRefund ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ShopRefund') } as ShopRefundProps;
      for (const x of shopProblems(out, spec.expect)) fail(`ShopRefund: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BankCounter': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `BankCounter ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'BankCounter') } as BankCounterProps;
      for (const x of bankProblems(out, spec.expect)) fail(`BankCounter: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WhoDoes': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `WhoDoes ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'WhoDoes') } as WhoDoesProps;
      for (const x of whoProblems(out)) fail(`WhoDoes: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'OneInThousand': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `OneInThousand ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'OneInThousand') } as OneInThousandProps;
      for (const x of riskProblems(out)) fail(`OneInThousand: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ResultLoop': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ResultLoop ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ResultLoop') } as ResultLoopProps;
      for (const x of loopResultProblems(out)) fail(`ResultLoop: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReceiptProof': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ReceiptProof ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ReceiptProof') } as ReceiptProofProps;
      for (const x of receiptProblems(out)) fail(`ReceiptProof: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'KeyLeak': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `KeyLeak ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'KeyLeak') } as KeyLeakProps;
      for (const x of leakProblems(out, spec.expect)) fail(`KeyLeak: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HouseKey': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HouseKey ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HouseKey') } as HouseKeyProps;
      for (const x of houseProblems(out)) fail(`HouseKey: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PhotoAlbum': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PhotoAlbum ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PhotoAlbum') } as PhotoAlbumProps;
      for (const x of albumProblems(out, spec.expect)) fail(`PhotoAlbum: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ChangeLock': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ChangeLock ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ChangeLock') } as ChangeLockProps;
      for (const x of lockProblems(out, spec.expect)) fail(`ChangeLock: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreeBoxes': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ThreeBoxes ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ThreeBoxes') } as ThreeBoxesProps;
      for (const x of boxProblems(out)) fail(`ThreeBoxes: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'KeySources': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `KeySources ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'KeySources') } as KeySourcesProps;
      for (const x of sourceProblems(out)) fail(`KeySources: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CiRobot': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CiRobot ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CiRobot') } as CiRobotProps;
      for (const x of ciProblems(out)) fail(`CiRobot: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RobotPass': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RobotPass ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RobotPass') } as RobotPassProps;
      for (const x of passProblems(out)) fail(`RobotPass: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CalmFriday': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CalmFriday ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CalmFriday') } as CalmFridayProps;
      for (const x of calmProblems(out)) fail(`CalmFriday: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CakeOrder': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CakeOrder ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CakeOrder') } as CakeOrderProps;
      for (const x of orderProblems(out, spec.expect)) fail(`CakeOrder: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'StoryInHead': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `StoryInHead ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'StoryInHead') } as StoryInHeadProps;
      for (const x of headProblems(out)) fail(`StoryInHead: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FirstDay': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `FirstDay ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'FirstDay') } as FirstDayProps;
      for (const x of dayProblems(out)) fail(`FirstDay: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoPrompts': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TwoPrompts ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TwoPrompts') } as TwoPromptsProps;
      for (const x of twoProblems(out)) fail(`TwoPrompts: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReasonLight': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ReasonLight ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ReasonLight') } as ReasonLightProps;
      for (const x of lightProblems(out, spec.expect)) fail(`ReasonLight: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CakeWish': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CakeWish ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CakeWish') } as CakeWishProps;
      for (const x of wishProblems(out)) fail(`CakeWish: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MixedPapers': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `MixedPapers ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'MixedPapers') } as MixedPapersProps;
      for (const x of mixProblems(out)) fail(`MixedPapers: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LongFirst': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LongFirst ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LongFirst') } as LongFirstProps;
      for (const x of longProblems(out, spec.expect)) fail(`LongFirst: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CakeParty': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CakeParty ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CakeParty') } as CakePartyProps;
      for (const x of partyProblems(out, spec.expect)) fail(`CakeParty: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ClinicSort': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ClinicSort ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ClinicSort') } as ClinicSortProps;
      for (const x of sortProblems(out, spec.expect)) fail(`ClinicSort: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RipeApples': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RipeApples ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RipeApples') } as RipeApplesProps;
      for (const x of ripeProblems(out)) fail(`RipeApples: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ToneFog': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ToneFog ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ToneFog') } as ToneFogProps;
      for (const x of fogProblems(out)) fail(`ToneFog: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ExamplePull': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ExamplePull ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ExamplePull') } as ExamplePullProps;
      for (const x of pullProblems(out)) fail(`ExamplePull: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LoudQuiet': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LoudQuiet ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LoudQuiet') } as LoudQuietProps;
      for (const x of loudProblems(out, spec.expect)) fail(`LoudQuiet: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FourCorners': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `FourCorners ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'FourCorners') } as FourCornersProps;
      for (const x of cornerProblems(out, spec.expect)) fail(`FourCorners: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TagWrap': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TagWrap ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TagWrap') } as TagWrapProps;
      for (const x of wrapProblems(out)) fail(`TagWrap: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'InvoiceBelt': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `InvoiceBelt ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'InvoiceBelt') } as InvoiceBeltProps;
      for (const x of beltProblems(out, spec.expect)) fail(`InvoiceBelt: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LetterOrForm': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LetterOrForm ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LetterOrForm') } as LetterOrFormProps;
      for (const x of letterProblems(out)) fail(`LetterOrForm: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PoliteRuns': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PoliteRuns ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PoliteRuns') } as PoliteRunsProps;
      for (const x of runsProblems(out, spec.expect)) fail(`PoliteRuns: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SchemaForm': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SchemaForm ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SchemaForm') } as SchemaFormProps;
      for (const x of schemaProblems(out)) fail(`SchemaForm: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'EmptyBox': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `EmptyBox ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'EmptyBox') } as EmptyBoxProps;
      for (const x of emptyProblems(out)) fail(`EmptyBox: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ShapeTruth': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ShapeTruth ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ShapeTruth') } as ShapeTruthProps;
      for (const x of truthProblems(out)) fail(`ShapeTruth: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TotalCheck': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TotalCheck ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TotalCheck') } as TotalCheckProps;
      for (const x of totalProblems(out, spec.expect)) fail(`TotalCheck: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'KitchenPlan': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `KitchenPlan ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'KitchenPlan') } as KitchenPlanProps;
      for (const x of kitchenProblems(out, spec.expect)) fail(`KitchenPlan: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ShiftNote': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ShiftNote ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ShiftNote') } as ShiftNoteProps;
      for (const x of shiftProblems(out, spec.expect)) fail(`ShiftNote: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ChatFold': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ChatFold ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ChatFold') } as ChatFoldProps;
      for (const x of foldProblems(out, spec.expect)) fail(`ChatFold: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'KeepList': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `KeepList ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'KeepList') } as KeepListProps;
      for (const x of keepProblems(out)) fail(`KeepList: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WallBoard': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `WallBoard ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'WallBoard') } as WallBoardProps;
      for (const x of boardProblems(out)) fail(`WallBoard: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoBoards': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TwoBoards ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TwoBoards') } as TwoBoardsProps;
      for (const x of twoBoardsProblems(out)) fail(`TwoBoards: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ClearAway': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ClearAway ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ClearAway') } as ClearAwayProps;
      for (const x of clearProblems(out, spec.expect)) fail(`ClearAway: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FreshStart': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `FreshStart ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'FreshStart') } as FreshStartProps;
      for (const x of freshProblems(out)) fail(`FreshStart: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'DogOffice': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `DogOffice ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'DogOffice') } as DogOfficeProps;
      for (const x of dogProblems(out, spec.expect)) fail(`DogOffice: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoGuides': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TwoGuides ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TwoGuides') } as TwoGuidesProps;
      for (const x of guideProblems(out)) fail(`TwoGuides: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FitWords': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `FitWords ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'FitWords') } as FitWordsProps;
      for (const x of fitProblems(out)) fail(`FitWords: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WayOut': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `WayOut ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'WayOut') } as WayOutProps;
      for (const x of wayProblems(out)) fail(`WayOut: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'QuotesFirst': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `QuotesFirst ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'QuotesFirst') } as QuotesFirstProps;
      for (const x of quoteProblems(out)) fail(`QuotesFirst: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CiteThreads': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CiteThreads ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CiteThreads') } as CiteThreadsProps;
      for (const x of citeProblems(out, spec.expect)) fail(`CiteThreads: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CiteLimits': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CiteLimits ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CiteLimits') } as CiteLimitsProps;
      for (const x of limitProblems(out)) fail(`CiteLimits: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WasherHelp': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `WasherHelp ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'WasherHelp') } as WasherHelpProps;
      for (const x of washerProblems(out)) fail(`WasherHelp: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThinCookbook': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ThinCookbook ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ThinCookbook') } as ThinCookbookProps;
      for (const x of fanProblems(out)) fail(`ThinCookbook: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LibraryTrip': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LibraryTrip ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LibraryTrip') } as LibraryTripProps;
      for (const x of tripProblems(out, spec.expect)) fail(`LibraryTrip: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoWays': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TwoWays ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TwoWays') } as TwoWaysProps;
      for (const x of waysProblems(out)) fail(`TwoWays: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PageLine': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PageLine ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PageLine') } as PageLineProps;
      for (const x of lineProblems(out, spec.expect)) fail(`PageLine: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WhenSearch': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `WhenSearch ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'WhenSearch') } as WhenSearchProps;
      for (const x of whenProblems(out)) fail(`WhenSearch: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MeaningMap': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `MeaningMap ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'MeaningMap') } as MeaningMapProps;
      for (const x of mapProblems(out)) fail(`MeaningMap: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CutPiece': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CutPiece ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CutPiece') } as CutPieceProps;
      for (const x of cutProblems(out)) fail(`CutPiece: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SwitchHouse': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SwitchHouse ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SwitchHouse') } as SwitchHouseProps;
      for (const x of houseSwitchProblems(out, spec.expect)) fail(`SwitchHouse: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ToolWall': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ToolWall ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ToolWall') } as ToolWallProps;
      for (const x of toolWallProblems(out)) fail(`ToolWall: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LabelMaker': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LabelMaker ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LabelMaker') } as LabelMakerProps;
      for (const x of labelProblems(out)) fail(`LabelMaker: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FrontNames': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `FrontNames ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'FrontNames') } as FrontNamesProps;
      for (const x of frontProblems(out)) fail(`FrontNames: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'OneTrip': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `OneTrip ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'OneTrip') } as OneTripProps;
      for (const x of tripProblems2(out, spec.expect)) fail(`OneTrip: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'AnswerDesk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `AnswerDesk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'AnswerDesk') } as AnswerDeskProps;
      for (const x of answerProblems(out, spec.expect)) fail(`AnswerDesk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TenQuestions': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TenQuestions ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TenQuestions') } as TenQuestionsProps;
      for (const x of tenProblems(out, spec.expect)) fail(`TenQuestions: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HotelMixup': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HotelMixup ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HotelMixup') } as HotelMixupProps;
      for (const x of mixupProblems(out, spec.expect)) fail(`HotelMixup: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'AppWeb': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `AppWeb ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'AppWeb') } as AppWebProps;
      for (const x of webProblems(out, spec.expect)) fail(`AppWeb: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PlugHouse': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PlugHouse ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PlugHouse') } as PlugHouseProps;
      for (const x of plugHouseProblems(out)) fail(`PlugHouse: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'NamedPlug': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `NamedPlug ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'NamedPlug') } as NamedPlugProps;
      for (const x of namedProblems(out)) fail(`NamedPlug: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreePins': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ThreePins ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ThreePins') } as ThreePinsProps;
      for (const x of pinsProblems(out)) fail(`ThreePins: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoPlaces': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TwoPlaces ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TwoPlaces') } as TwoPlacesProps;
      for (const x of placesProblems(out)) fail(`TwoPlaces: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'StrangeBox': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `StrangeBox ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'StrangeBox') } as StrangeBoxProps;
      for (const x of strangeProblems(out)) fail(`StrangeBox: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RightsGate': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RightsGate ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RightsGate') } as RightsGateProps;
      for (const x of rightsProblems(out)) fail(`RightsGate: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SwitchCrowd': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SwitchCrowd ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SwitchCrowd') } as SwitchCrowdProps;
      for (const x of wallCrowdProblems(out, spec.expect)) fail(`SwitchCrowd: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'NewCook': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `NewCook ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'NewCook') } as NewCookProps;
      for (const x of cookProblems(out)) fail(`NewCook: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MondayReports': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `MondayReports ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'MondayReports') } as MondayReportsProps;
      for (const x of mondaysProblems(out, spec.expect)) fail(`MondayReports: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RecipeGap': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RecipeGap ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RecipeGap') } as RecipeGapProps;
      for (const x of gapProblems(out, spec.expect)) fail(`RecipeGap: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReadAloud': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ReadAloud ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ReadAloud') } as ReadAloudProps;
      for (const x of aloudProblems(out, spec.expect)) fail(`ReadAloud: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SkillShelf': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SkillShelf ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SkillShelf') } as SkillShelfProps;
      for (const x of shelfProblems(out, spec.expect)) fail(`SkillShelf: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreeSigns': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ThreeSigns ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ThreeSigns') } as ThreeSignsProps;
      for (const x of signsProblems(out)) fail(`ThreeSigns: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'OnePage': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `OnePage ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'OnePage') } as OnePageProps;
      for (const x of onePageProblems(out)) fail(`OnePage: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MountainWays': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `MountainWays ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'MountainWays') } as MountainWaysProps;
      for (const x of mountainProblems(out, spec.expect)) fail(`MountainWays: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LongWalk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LongWalk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LongWalk') } as LongWalkProps;
      for (const x of walkProblems(out, spec.expect)) fail(`LongWalk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RailsLaid': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RailsLaid ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RailsLaid') } as RailsLaidProps;
      for (const x of laidProblems(out, spec.expect)) fail(`RailsLaid: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CodeRoute': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CodeRoute ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CodeRoute'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as CodeRouteProps;
      for (const x of codeRouteProblems(out, monoWidth, spec.expect)) fail(`CodeRoute: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RouteSigns': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RouteSigns ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RouteSigns') } as RouteSignsProps;
      for (const x of rsignProblems(out)) fail(`RouteSigns: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CarpetBump': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CarpetBump ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CarpetBump') } as CarpetBumpProps;
      for (const x of bumpProblems(out, spec.expect)) fail(`CarpetBump: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'NewsOffice': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `NewsOffice ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'NewsOffice') } as NewsOfficeProps;
      for (const x of newsOfficeProblems(out)) fail(`NewsOffice: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'DeskChain': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `DeskChain ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'DeskChain') } as DeskChainProps;
      for (const x of chainProblems(out)) fail(`DeskChain: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LetterSort': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LetterSort ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LetterSort') } as LetterSortProps;
      for (const x of newsSortProblems(out, spec.expect)) fail(`LetterSort: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SameTime': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SameTime ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SameTime') } as SameTimeProps;
      for (const x of sameProblems(out, spec.expect)) fail(`SameTime: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ChiefDesk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ChiefDesk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ChiefDesk') } as ChiefDeskProps;
      for (const x of chiefProblems(out)) fail(`ChiefDesk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'EditorLoop': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `EditorLoop ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'EditorLoop') } as EditorLoopProps;
      for (const x of editorProblems(out, spec.expect)) fail(`EditorLoop: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PromptCut': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PromptCut ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PromptCut') } as PromptCutProps;
      for (const x of newsCutProblems(out)) fail(`PromptCut: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'DeskCode': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `DeskCode ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'DeskCode'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as DeskCodeProps;
      for (const x of dcodeProblems(out, monoWidth)) fail(`DeskCode: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PressRoom': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PressRoom ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PressRoom') } as PressRoomProps;
      for (const x of pressProblems(out)) fail(`PressRoom: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HelperHotels': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HelperHotels ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HelperHotels') } as HelperHotelsProps;
      for (const x of hotelsProblems(out, spec.expect)) fail(`HelperHotels: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ShoppingNote': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ShoppingNote ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ShoppingNote') } as ShoppingNoteProps;
      for (const x of noteProblems(out, spec.expect)) fail(`ShoppingNote: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'OwnDesk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `OwnDesk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'OwnDesk') } as OwnDeskProps;
      for (const x of ownDeskProblems(out)) fail(`OwnDesk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'BetterNote': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `BetterNote ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'BetterNote') } as BetterNoteProps;
      for (const x of betterProblems(out, spec.expect)) fail(`BetterNote: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CleanDesk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CleanDesk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CleanDesk') } as CleanDeskProps;
      for (const x of cleanProblems(out, spec.expect)) fail(`CleanDesk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreeErrands': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ThreeErrands ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ThreeErrands') } as ThreeErrandsProps;
      for (const x of errandsProblems(out)) fail(`ThreeErrands: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HelperCode': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HelperCode ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HelperCode'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as HelperCodeProps;
      for (const x of hcodeProblems(out, monoWidth)) fail(`HelperCode: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SaltTrip': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SaltTrip ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SaltTrip') } as SaltTripProps;
      for (const x of saltProblems(out)) fail(`SaltTrip: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'WhenToSend': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `WhenToSend ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'WhenToSend') } as WhenToSendProps;
      for (const x of whenSendProblems(out)) fail(`WhenToSend: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SeaHotel': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SeaHotel ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SeaHotel') } as SeaHotelProps;
      for (const x of seaProblems(out)) fail(`SeaHotel: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LoopPile': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LoopPile ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LoopPile') } as LoopPileProps;
      for (const x of loopPileProblems(out, spec.expect)) fail(`LoopPile: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'VanSummer': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `VanSummer ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'VanSummer') } as VanSummerProps;
      for (const x of summerProblems(out)) fail(`VanSummer: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'VanNames': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `VanNames ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'VanNames') } as VanNamesProps;
      for (const x of vanNamesProblems(out)) fail(`VanNames: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CamperInside': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CamperInside ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CamperInside') } as CamperInsideProps;
      for (const x of insideProblems(out)) fail(`CamperInside: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PileToCamper': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PileToCamper ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PileToCamper') } as PileToCamperProps;
      for (const x of solveProblems(out, spec.expect)) fail(`PileToCamper: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CamperCode': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CamperCode ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CamperCode'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as CamperCodeProps;
      for (const x of ccodeProblems(out, monoWidth)) fail(`CamperCode: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ThreeRides': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ThreeRides ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ThreeRides') } as ThreeRidesProps;
      for (const x of ridesProblems(out)) fail(`ThreeRides: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CamperSea': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CamperSea ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CamperSea') } as CamperSeaProps;
      for (const x of campProblems(out)) fail(`CamperSea: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SadLetter': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SadLetter ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SadLetter') } as SadLetterProps;
      for (const x of sadProblems(out)) fail(`SadLetter: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoCrossings': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TwoCrossings ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TwoCrossings') } as TwoCrossingsProps;
      for (const x of crossingsProblems(out)) fail(`TwoCrossings: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SignOrGate': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SignOrGate ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SignOrGate') } as SignOrGateProps;
      for (const x of crossNamesProblems(out)) fail(`SignOrGate: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'StoryScale': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `StoryScale ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'StoryScale') } as StoryScaleProps;
      for (const x of scaleProblems(out)) fail(`StoryScale: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HookCheck': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HookCheck ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HookCheck'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as HookCheckProps;
      for (const x of hookCheckProblems(out)) fail(`HookCheck: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HookHang': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HookHang ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HookHang'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as HookHangProps;
      for (const x of hangProblems(out)) fail(`HookHang: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HookPosts': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HookPosts ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HookPosts') } as HookPostsProps;
      for (const x of postsProblems(out)) fail(`HookPosts: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SideWay': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SideWay ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SideWay') } as SideWayProps;
      for (const x of sideWayProblems(out)) fail(`SideWay: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'GiftGate': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `GiftGate ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'GiftGate') } as GiftGateProps;
      for (const x of giftProblems(out)) fail(`GiftGate: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LateShift': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LateShift ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LateShift') } as LateShiftProps;
      for (const x of lightShiftProblems(out)) fail(`LateShift: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LighthouseStory': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LighthouseStory ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LighthouseStory') } as LighthouseStoryProps;
      for (const x of lightStoryProblems(out)) fail(`LighthouseStory: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LogbookNames': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LogbookNames ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LogbookNames') } as LogbookNamesProps;
      for (const x of lightNamedProblems(out)) fail(`LogbookNames: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LogbookPages': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LogbookPages ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LogbookPages') } as LogbookPagesProps;
      for (const x of lightPagesProblems(out)) fail(`LogbookPages: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PageAsk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `PageAsk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'PageAsk') } as PageAskProps;
      for (const x of lightAskProblems(out)) fail(`PageAsk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'MemoryCode': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `MemoryCode ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'MemoryCode'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as MemoryCodeProps;
      for (const x of lightMemoryProblems(out)) fail(`MemoryCode: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'StrangerInk': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `StrangerInk ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'StrangerInk') } as StrangerInkProps;
      for (const x of lightInkProblems(out)) fail(`StrangerInk: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'FolderFence': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `FolderFence ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'FolderFence') } as FolderFenceProps;
      for (const x of lightFenceProblems(out)) fail(`FolderFence: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LastBeam': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LastBeam ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LastBeam') } as LastBeamProps;
      for (const x of lightFifthProblems(out)) fail(`LastBeam: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RoomsFree': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RoomsFree ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RoomsFree') } as RoomsFreeProps;
      for (const x of traceFreeProblems(out)) fail(`RoomsFree: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ParcelMap': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ParcelMap ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ParcelMap') } as ParcelMapProps;
      for (const x of traceParcelProblems(out)) fail(`ParcelMap: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TraceNames': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TraceNames ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TraceNames') } as TraceNamesProps;
      for (const x of traceTraceNamesProblems(out)) fail(`TraceNames: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TraceLens': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TraceLens ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TraceLens') } as TraceLensProps;
      for (const x of traceLensProblems(out)) fail(`TraceLens: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TraceCode': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TraceCode ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TraceCode'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as TraceCodeProps;
      for (const x of traceTraceCodeProblems(out)) fail(`TraceCode: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TraceLock': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TraceLock ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TraceLock') } as TraceLockProps;
      for (const x of traceTraceLockProblems(out)) fail(`TraceLock: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TraceClimb': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TraceClimb ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TraceClimb') } as TraceClimbProps;
      for (const x of traceClimbProblems(out)) fail(`TraceClimb: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TraceSigns': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `TraceSigns ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'TraceSigns') } as TraceSignsProps;
      for (const x of traceSignsProblems(out)) fail(`TraceSigns: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LastWindow': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LastWindow ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LastWindow') } as LastWindowProps;
      for (const x of traceLastWindowProblems(out)) fail(`LastWindow: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RulesScroll': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RulesScroll ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RulesScroll') } as RulesScrollProps;
      for (const x of sitterScrollProblems(out)) fail(`RulesScroll: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SitterKitchen': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SitterKitchen ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SitterKitchen') } as SitterKitchenProps;
      for (const x of sitterKitchenProblems(out)) fail(`SitterKitchen: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SitterNames': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SitterNames ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SitterNames') } as SitterNamesProps;
      for (const x of sitterNameProblems(out)) fail(`SitterNames: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ScrollCut': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ScrollCut ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ScrollCut') } as ScrollCutProps;
      for (const x of sitterCutProblems(out)) fail(`ScrollCut: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'KeyLists': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `KeyLists ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'KeyLists'), lines: spec.props.code.replace(/\s+$/, '').split('\n') } as KeyListsProps;
      for (const x of sitterListsProblems(out)) fail(`KeyLists: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'DenyFirst': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `DenyFirst ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'DenyFirst') } as DenyFirstProps;
      for (const x of sitterDenyProblems(out)) fail(`DenyFirst: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'RuleShelves': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `RuleShelves ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'RuleShelves') } as RuleShelvesProps;
      for (const x of sitterShelvesProblems(out)) fail(`RuleShelves: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'SitterModes': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `SitterModes ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'SitterModes') } as SitterModesProps;
      for (const x of sitterModesProblems(out)) fail(`SitterModes: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CatSeven': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `CatSeven ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'CatSeven') } as CatSevenProps;
      for (const x of sitterCatProblems(out)) fail(`CatSeven: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'HelpLine': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `HelpLine ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'HelpLine') } as HelpLineProps;
      for (const x of helpProblems(out, spec.expect)) fail(`HelpLine: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ToolBelt': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ToolBelt ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ToolBelt') } as ToolBeltProps;
      for (const x of toolBeltProblems(out)) fail(`ToolBelt: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ReplySplit': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ReplySplit ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ReplySplit') } as ReplySplitProps;
      for (const x of replySplitProblems(out)) fail(`ReplySplit: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LoopRing': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `LoopRing ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'LoopRing') } as LoopRingProps;
      for (const x of ringProblems(out, spec.expect)) fail(`LoopRing: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'ShoeWait': {
      const out = { ...(framesOf(spec.props, (a, l) => R(a, `ShoeWait ${l}`), '') as object), ...courseBand(spec.props, R, fail, 'ShoeWait') } as ShoeWaitProps;
      for (const x of shoeProblems(out, spec.expect)) fail(`ShoeWait: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'TwoLimits': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `TwoLimits ${l}`), side = (x: typeof p.left | typeof p.right, l: string) => ({ name: x.name, nameAt: r(x.name_at, `${l} name_at`), whose: x.whose, whoseAt: r(x.whose_at, `${l} whose_at`), at: r(x.at, l) });
      const out: TwoLimitsProps = { left: { ...side(p.left, 'left'), left: p.left.left, unit: p.left.unit }, right: { ...side(p.right, 'right'), papers: p.right.papers.map((x) => ({ text: x.text, at: r(x.at, `paper "${x.text}"`) })), fullAt: r(p.right.full_at, 'full_at') }, reply: p.reply, both: r(p.both, 'both'), cut: { text: p.cut.text, at: r(p.cut.at, 'cut') }, ...courseBand(p, R, fail, 'TwoLimits') };
      for (const x of limitsProblems(out)) fail(`TwoLimits: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'EventLine': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `EventLine ${l}`);
      const out: EventLineProps = {
        claude: p.claude, app: p.app, slots: p.slots.map((s) => { const at = r(s.at, s.name); return { name: s.name, gist: s.gist, at, gistAt: s.gist_at !== undefined ? r(s.gist_at, `${s.name} gist_at`) : at, mono: s.mono, is: s.is, isAt: s.is_at !== undefined ? r(s.is_at, `${s.name} is_at`) : at, travel: s.travel, ...(s.many ? { many: s.many } : {}), pulses: s.pulses.map((a, i) => r(a, `${s.name} pulse ${i + 1}`)) }; }),
        ...(p.again ? { again: { at: r(p.again.at, 'again'), slots: p.again.slots.map((x) => x - 1), text: p.again.text } } : {}), ...(p.silent_at !== undefined ? { silentAt: r(p.silent_at, 'silent_at') } : {}), ...(p.tour_at !== undefined ? { tourAt: r(p.tour_at, 'tour_at') } : {}), ...(p.missing ? { missing: { slot: p.missing.slot - 1, from: (p.missing.from ?? p.missing.slot) - 1, at: r(p.missing.at, 'missing'), text: p.missing.text } } : {}), ...courseBand(p, R, fail, 'EventLine'),
      };
      for (const x of eventProblems(out, spec.expect)) fail(`EventLine: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'PageTrain': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `PageTrain ${l}`), k = p.think;
      const out: PageTrainProps = {
        pages: p.pages, first: p.first, addAt: r(p.add_at, 'add_at'), add: p.add, keepAt: r(p.keep_at, 'keep_at'), edit: { page: p.edit.page, at: r(p.edit.at, 'edit') }, erase: { page: p.erase.page, at: r(p.erase.at, 'erase') }, cache: { text: p.cache.text, at: r(p.cache.at, 'cache'), breakAt: r(p.cache.break_at, 'cache break_at') }, think: { page: k.page, text: k.text, at: r(k.at, 'think'), linkAt: r(k.link_at, 'think link_at'), ...(k.link ? { link: k.link } : {}), ...(k.hit_at !== undefined ? { hitAt: r(k.hit_at, 'think hit_at') } : {}), fail: k.fail, failAt: r(k.fail_at, 'think fail_at') },
        rewindAt: r(p.rewind_at, 'rewind_at'), noEdit: { at: r(p.no_edit.at, 'no_edit') }, news: { text: p.news.text, at: r(p.news.at, 'news') }, cut: { at: r(p.cut.at, 'cut'), text: p.cut.text, textAt: r(p.cut.text_at, 'cut text_at'), ...(p.cut.title ? { title: p.cut.title } : {}) }, ...courseBand(p, R, fail, 'PageTrain'),
      };
      for (const x of trainProblems(out, spec.expect)) fail(`PageTrain: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'NextToken': {
      const p = spec.props, r = (a: Anchor, l: string) => R(a, `NextToken ${l}`);
      const out: NextTokenProps = {
        text: p.text, textAt: p.text_at !== undefined ? r(p.text_at, 'text_at') : 0, question: p.question, ...(p.label ? { label: p.label } : {}),
        rounds: p.rounds.map((x, i) => { const at = r(x.at, `round ${i + 1}`); return { at, options: x.options.map((o, j) => ({ token: o.token, score: o.score, rest: o.rest, at: o.at !== undefined ? r(o.at, `option "${o.token}"`) : at + 6 * j })), ...(x.pick !== undefined && x.pick_at !== undefined ? { pick: x.pick, pickAt: r(x.pick_at, `pick "${x.pick}"`) } : {}) }; }),
        reads: p.reads.map((a, i) => r(a, `read ${i + 1}`)), add: p.add.map((x) => ({ token: x.token, at: r(x.at, `add "${x.token}"`) })), ...(p.echo ? { echo: { text: p.echo.text, at: r(p.echo.at, 'echo'), count: p.echo.count } } : {}),
        ...(p.pieces ? { pieces: { ...(p.pieces.blank ? { blank: { count: p.pieces.blank.count, at: r(p.pieces.blank.at, 'blank'), fill: p.pieces.blank.fill, fillAt: r(p.pieces.blank.fill_at, 'blank fill_at') } } : {}), items: p.pieces.items.map((x) => ({ word: x.word, parts: x.parts, at: r(x.at, `piece "${x.word}"`) })), until: r(p.pieces.until, 'pieces until') } } : {}),
        ...(p.paths ? { paths: { forkAt: r(p.paths.fork_at, 'fork_at'), items: p.paths.items.map((x) => ({ token: x.token, at: r(x.at, `path "${x.token}"`), then: x.then, thenAt: r(x.then_at, `path "${x.token}" then_at`) })) } } : {}),
        checks: p.checks.map((x) => { const at = r(x.at, `check "${x.text}"`); return { text: x.text, mono: x.mono, at, is: x.is, markAt: x.mark_at !== undefined ? r(x.mark_at, `check "${x.text}" mark_at`) : at + 8 }; }),
        ...(p.request ? { request: { title: p.request.title, pulses: p.request.pulses.map((x) => ({ part: x.part, at: r(x.at, `request pulse ${x.part}`) })), parts: p.request.parts.map((x, i) => ({ ...(x.who ? { who: x.who } : {}), lines: x.lines.map((l) => ({ text: l.text, at: r(l.at, `request "${l.text}"`) })), ...(x.empty ? { empty: { text: x.empty.text, at: r(x.empty.at, `request part ${i + 1} empty`) } } : {}) })) } } : {}),
        ...(p.rescore ? { rescore: { at: r(p.rescore.at, 'rescore'), scores: p.rescore.scores } } : {}), ...(p.answer ? { answer: { text: p.answer.text, at: r(p.answer.at, 'answer'), is: p.answer.is, markAt: r(p.answer.mark_at, 'answer mark_at') } } : {}),
        ...courseBand(p, R, fail, 'NextToken'),
      };
      const expect = spec.expect && { request: spec.expect.request?.map((x) => ({ ...x, at: r(x.at, `expect "${x.text}"`) })) };
      for (const x of nextTokenProblems(out, expect)) fail(`NextToken: ${x}`);
      return out as unknown as Record<string, unknown>;
    }
    case 'LessonCard': {
      const out = { title: spec.props.title, module: spec.props.module };
      for (const x of lessonProblems(out)) fail(`LessonCard: ${x}`);
      return out;
    }
    case 'HashRing': {
      const p = spec.props;
      const servers = p.servers.map((s) => ({ id: s.id, label: s.label ?? s.id, ...(s.hash_name ? { hashName: s.hash_name } : {}), vnodes: s.vnodes, weight: s.weight, active: s.active, at: s.at ? R(s.at, `HashRing server ${s.id} lands`) : 0 }));
      const ids = new Set(servers.map((s) => s.id));
      if (ids.size !== servers.length) fail('HashRing: duplicate server id');
      const keys = Array.isArray(p.keys) ? p.keys : Array.from({ length: p.keys.count }, (_, i) => `${(p.keys as { prefix: string }).prefix}${i + 1}`);
      const keysAt = p.keys_at ? R(p.keys_at, 'HashRing keys land') : 0;
      const events = p.events.map((e) => ({ id: e.id, at: R(e.at, `HashRing event ${e.id}`), kind: e.kind, server: e.server, ...(e.vnodes !== undefined ? { vnodes: e.vnodes } : {}), ...(e.weight !== undefined ? { weight: e.weight } : {}) }));
      events.forEach((e, i) => {
        for (const sid of Array.isArray(e.server) ? e.server : [e.server]) if (!ids.has(sid)) fail(`HashRing event ${e.id}: unknown server "${sid}"`);
        if (i && e.at < events[i - 1].at + MIN_EVENT_GAP) fail(`HashRing: event ${e.id} (f${e.at}) must come at least ${MIN_EVENT_GAP} frames after ${events[i - 1].id} (f${events[i - 1].at}): the crash / join animation needs that long`);
      });
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('HashRing: duplicate event id');
      const lookups = p.lookups.map((l) => { if (!keys.includes(l.key)) fail(`HashRing lookup: no key "${l.key}"`); return { key: l.key, at: R(l.at, `HashRing lookup ${l.key}`) }; });
      const out: HashRingProps = {
        servers, keys, keysAt, keyLabels: p.key_labels, events, lookups,
        ...(p.curl ? { curl: { at: R(p.curl.at, 'HashRing curl') } } : {}),
        ...(p.arcs === true ? { arcsAt: 0 } : typeof p.arcs === 'object' ? { arcsAt: R(p.arcs.at, 'HashRing arcs') } : {}),
        ...(p.resolve_all ? { resolveAllAt: R(p.resolve_all, 'HashRing resolve_all') } : {}),
        ...(p.bars ? { bars: { at: R(p.bars.at, 'HashRing bars'), metric: p.bars.metric } } : {}),
        ...(p.moved ? { moved: { at: R(p.moved.at, 'HashRing moved counter') } } : {}),
      };
      if (p.mod_n) {
        const ev = events.find((e) => e.id === p.mod_n!.event);
        if (!ev) fail(`HashRing mod_n: no event "${p.mod_n.event}"`);
        out.modN = { at: R(p.mod_n.at, 'HashRing mod N strip'), event: p.mod_n.event };
        if (ev && out.modN.at < ev.at) fail(`HashRing mod_n: the strip (f${out.modN.at}) comes before its event ${ev.id} (f${ev.at})`);
      }
      return out as unknown as Record<string, unknown>;
    }
  }
};

/** HashZones has the same simulation; the checks only need `sim` and the event frames (state i starts at event i's frame). */
const buildZonesForChecks = (p: ZonesProps) => { const z = buildZones(p); return { sim: z.sim, eventFrames: p.events.map((e) => e.at) }; };

/** TASK-020: HashRing `expect:` - simulate the ring and fail the build when the story is wrong (ring/checks.ts). */
export const ringStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, sceneFrames: number, R: R, fail: Fail): void => {
  if ((spec.custom !== 'HashRing' && spec.custom !== 'HashZones') || !spec.expect) return;
  const m = spec.custom === 'HashZones' ? buildZonesForChecks(cprops as unknown as ZonesProps) : buildRingModel(cprops as unknown as HashRingProps);
  const win = (w?: [Anchor, Anchor]): ResolvedWindow | undefined => (w ? [R(w[0], 'HashRing expect window from'), R(w[1], 'HashRing expect window to')] : undefined);
  const ex = spec.expect;
  const msgs = checkRing(m.sim, m.eventFrames, sceneFrames, ex as never, { owner_of: (ex.owner_of ?? []).map((c) => win(c.window)), arc_share: (ex.arc_share ?? []).map((c) => win(c.window)) });
  for (const x of msgs) fail(x);
};

/** TASK-030: CacheFlow `expect:` - simulate the cache and fail the build when the story is wrong (cache/checks.ts). */
export const cacheStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, sceneFrames: number, R: R, fail: Fail): void => {
  if (spec.custom !== 'CacheFlow' || !spec.expect) return;
  const m = buildCache(cprops as unknown as CacheFlowProps);
  const win = (w?: [Anchor, Anchor]): [number, number] | undefined => (w ? [R(w[0], 'CacheFlow expect window from'), R(w[1], 'CacheFlow expect window to')] : undefined);
  const ex = spec.expect;
  for (const x of checkCache(m.sim, m.eventFrames, m.cacheFrames, sceneFrames, ex as never, { hits: (ex.hits ?? []).map((c) => win(c.window)), cache_has: (ex.cache_has ?? []).map((c) => win(c.window)), stale: (ex.stale ?? []).map((c) => win(c.window)) })) fail(x);
};

/** TASK-033: HashClock `expect:` (ring checks on the 12-hour clock) and CountOff `expect:` (hash mod N owners and moves). */
export const clockStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, sceneFrames: number, R: R, fail: Fail): void => {
  if (spec.custom === 'CountOff') { if (spec.expect) for (const x of checkCountOff(cprops as unknown as CountOffProps, spec.expect)) fail(x); return; }
  if (spec.custom !== 'HashClock' || !spec.expect) return;
  let m: ReturnType<typeof buildClock>;
  try { m = buildClock(cprops as unknown as HashClockProps); } catch { return; }
  const win = (w?: [Anchor, Anchor]): ResolvedWindow | undefined => (w ? [R(w[0], 'HashClock expect window from'), R(w[1], 'HashClock expect window to')] : undefined);
  const ex = spec.expect;
  for (const x of checkRing(m.sim, m.eventFrames, sceneFrames, ex as never, { owner_of: (ex.owner_of ?? []).map((c) => win(c.window)), hours: (ex.hours ?? []).map((c) => win(c.window)) })) fail(x);
};

/** ReplicaFlow `expect:` (TASK-035): what each database holds, when "saved" is said, how many primaries there are */
export const replicaStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, R: R, fail: Fail): void => {
  if (spec.custom !== 'ReplicaFlow' || !spec.expect) return;
  const r = (a: Anchor) => R(a, 'ReplicaFlow expect'), ex = spec.expect;
  const at: RepExpect = {
    rows: ex.rows?.map((c) => ({ ...c, at: r(c.at) })), read: ex.read, saved: ex.saved,
    primaries: ex.primaries?.map((c) => ({ count: c.count, from: r(c.from), ...(c.to ? { to: r(c.to) } : {}) })),
    values: ex.values?.map((c) => ({ ...c, at: r(c.at) })),
  };
  for (const x of checkReplication(buildReplica(cprops as unknown as ReplicaFlowProps).sim, at)) fail(x);
};
