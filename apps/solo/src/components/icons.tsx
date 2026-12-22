"use client";
/**
 * Solo's icons. Variation B draws Phosphor (six weights, so one family can be quiet in lists and filled for a selected
 * state); Variation A keeps Lucide. Every screen imports from here instead of "lucide-react", so A and B can share the
 * same components. Reasons: docs/variation-b-rationale.md.
 *
 * In B: Lucide's `strokeWidth` of 2.5 or more becomes Phosphor's bold weight, a `fill` becomes the fill weight, and
 * anything can pass `weight` directly (Lucide ignores it). Phosphor sizes to 1em by default, so the Lucide default of
 * 24px is kept.
 */
import { useSyncExternalStore, type ComponentType } from "react";
import type { LucideIcon as LIcon, LucideProps } from "lucide-react";
import type { Icon as PIcon, IconWeight } from "@phosphor-icons/react";
import {
  ArrowLeft as LArrowLeft,
  ArrowRight as LArrowRight,
  ArrowUp as LArrowUp,
  ArrowUpRight as LArrowUpRight,
  AtSign as LAtSign,
  BadgeCheck as LBadgeCheck,
  Ban as LBan,
  Bell as LBell,
  BellOff as LBellOff,
  BellRing as LBellRing,
  Camera as LCamera,
  Check as LCheck,
  CheckCheck as LCheckCheck,
  CheckCircle2 as LCheckCircle2,
  ChevronDown as LChevronDown,
  ChevronRight as LChevronRight,
  CircleAlert as LCircleAlert,
  CircleDashed as LCircleDashed,
  Clapperboard as LClapperboard,
  Clock as LClock,
  CloudOff as LCloudOff,
  Compass as LCompass,
  Copy as LCopy,
  Crown as LCrown,
  Download as LDownload,
  Eye as LEye,
  EyeOff as LEyeOff,
  FileText as LFileText,
  Flag as LFlag,
  FolderOpen as LFolderOpen,
  Gift as LGift,
  Handshake as LHandshake,
  HelpCircle as LHelpCircle,
  Images as LImages,
  Landmark as LLandmark,
  Languages as LLanguages,
  Layers as LLayers,
  LayoutGrid as LLayoutGrid,
  LayoutTemplate as LLayoutTemplate,
  Link2 as LLink2,
  Lock as LLock,
  LogOut as LLogOut,
  MapPin as LMapPin,
  Megaphone as LMegaphone,
  MessageCircle as LMessageCircle,
  MessagesSquare as LMessagesSquare,
  Minus as LMinus,
  Moon as LMoon,
  MoreHorizontal as LMoreHorizontal,
  Paintbrush as LPaintbrush,
  Palette as LPalette,
  PanelLeft as LPanelLeft,
  Paperclip as LPaperclip,
  Pause as LPause,
  Pencil as LPencil,
  Play as LPlay,
  Plus as LPlus,
  RefreshCw as LRefreshCw,
  Repeat2 as LRepeat2,
  RotateCcw as LRotateCcw,
  Search as LSearch,
  Send as LSend,
  Settings as LSettings,
  Share2 as LShare2,
  Shield as LShield,
  ShieldAlert as LShieldAlert,
  ShieldCheck as LShieldCheck,
  ShoppingBag as LShoppingBag,
  SkipForward as LSkipForward,
  SlidersHorizontal as LSlidersHorizontal,
  Smartphone as LSmartphone,
  Smile as LSmile,
  Star as LStar,
  Sun as LSun,
  Trash2 as LTrash2,
  TriangleAlert as LTriangleAlert,
  Trophy as LTrophy,
  Type as LType,
  Upload as LUpload,
  User as LUser,
  UserRound as LUserRound,
  UserX as LUserX,
  Users as LUsers,
  Wallet as LWallet,
  Wrench as LWrench,
  X as LX,
  Zap as LZap,
} from "lucide-react";
import {
  ArrowLeftIcon as PArrowLeft,
  ArrowRightIcon as PArrowRight,
  ArrowUpIcon as PArrowUp,
  ArrowUpRightIcon as PArrowUpRight,
  AtIcon as PAtSign,
  SealCheckIcon as PBadgeCheck,
  ProhibitIcon as PBan,
  BellIcon as PBell,
  BellSlashIcon as PBellOff,
  BellRingingIcon as PBellRing,
  CameraIcon as PCamera,
  CheckIcon as PCheck,
  ChecksIcon as PCheckCheck,
  CheckCircleIcon as PCheckCircle2,
  CaretDownIcon as PChevronDown,
  CaretRightIcon as PChevronRight,
  WarningCircleIcon as PCircleAlert,
  CircleDashedIcon as PCircleDashed,
  FilmSlateIcon as PClapperboard,
  ClockIcon as PClock,
  CloudSlashIcon as PCloudOff,
  CompassIcon as PCompass,
  CopyIcon as PCopy,
  CrownIcon as PCrown,
  DownloadSimpleIcon as PDownload,
  EyeIcon as PEye,
  EyeSlashIcon as PEyeOff,
  FileTextIcon as PFileText,
  FlagIcon as PFlag,
  FolderOpenIcon as PFolderOpen,
  GiftIcon as PGift,
  HandshakeIcon as PHandshake,
  QuestionIcon as PHelpCircle,
  ImagesIcon as PImages,
  BankIcon as PLandmark,
  TranslateIcon as PLanguages,
  StackIcon as PLayers,
  SquaresFourIcon as PLayoutGrid,
  LayoutIcon as PLayoutTemplate,
  LinkSimpleIcon as PLink2,
  LockIcon as PLock,
  SignOutIcon as PLogOut,
  MapPinIcon as PMapPin,
  MegaphoneIcon as PMegaphone,
  ChatCircleIcon as PMessageCircle,
  ChatsIcon as PMessagesSquare,
  MinusIcon as PMinus,
  MoonIcon as PMoon,
  DotsThreeIcon as PMoreHorizontal,
  PaintBrushIcon as PPaintbrush,
  PaletteIcon as PPalette,
  SidebarIcon as PPanelLeft,
  PaperclipIcon as PPaperclip,
  PauseIcon as PPause,
  PencilSimpleIcon as PPencil,
  PlayIcon as PPlay,
  PlusIcon as PPlus,
  ArrowsClockwiseIcon as PRefreshCw,
  RepeatIcon as PRepeat2,
  ArrowCounterClockwiseIcon as PRotateCcw,
  MagnifyingGlassIcon as PSearch,
  PaperPlaneTiltIcon as PSend,
  GearSixIcon as PSettings,
  ShareNetworkIcon as PShare2,
  ShieldIcon as PShield,
  ShieldWarningIcon as PShieldAlert,
  ShieldCheckIcon as PShieldCheck,
  ShoppingBagIcon as PShoppingBag,
  SkipForwardIcon as PSkipForward,
  SlidersHorizontalIcon as PSlidersHorizontal,
  DeviceMobileIcon as PSmartphone,
  SmileyIcon as PSmile,
  StarIcon as PStar,
  SunIcon as PSun,
  TrashIcon as PTrash2,
  WarningIcon as PTriangleAlert,
  TrophyIcon as PTrophy,
  TextAaIcon as PType,
  UploadSimpleIcon as PUpload,
  UserIcon as PUser,
  UserCircleIcon as PUserRound,
  UserMinusIcon as PUserX,
  UsersIcon as PUsers,
  WalletIcon as PWallet,
  WrenchIcon as PWrench,
  XIcon as PX,
  LightningIcon as PZap,
} from "@phosphor-icons/react";

export type IconProps = LucideProps & { weight?: IconWeight };
export type AppIcon = ComponentType<IconProps>;
/** kept so existing `LucideIcon` types keep working */
export type LucideIcon = AppIcon;

// one observer for the whole page, not one per icon
const subs = new Set<() => void>();
let mo: MutationObserver | undefined;
function subscribe(cb: () => void) {
  subs.add(cb);
  if (!mo) {
    mo = new MutationObserver(() => subs.forEach((f) => f()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-v"] });
  }
  return () => { subs.delete(cb); };
}
const isB = () => document.documentElement.dataset.v === "b";
const useIsB = () => useSyncExternalStore(subscribe, isB, () => false);

function make(Lc: LIcon, Ph: PIcon, name: string): AppIcon {
  function I({ weight, ...p }: IconProps) {
    if (!useIsB()) return <Lc {...p} />;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { size = 24, strokeWidth, fill, absoluteStrokeWidth, color, ref, ...rest } = p;
    // bold by default (regular read too thin beside the app's type, by the design lead's call); fill for selected states
    const w: IconWeight = weight ?? (fill && fill !== "none" ? "fill" : "bold");
    return <Ph size={size} weight={w} color={color ?? "currentColor"} {...rest} />;
  }
  I.displayName = name;
  return I;
}

export const ArrowLeft = make(LArrowLeft, PArrowLeft, "ArrowLeft");
export const ArrowRight = make(LArrowRight, PArrowRight, "ArrowRight");
export const ArrowUp = make(LArrowUp, PArrowUp, "ArrowUp");
export const ArrowUpRight = make(LArrowUpRight, PArrowUpRight, "ArrowUpRight");
export const AtSign = make(LAtSign, PAtSign, "AtSign");
export const BadgeCheck = make(LBadgeCheck, PBadgeCheck, "BadgeCheck");
export const Ban = make(LBan, PBan, "Ban");
export const Bell = make(LBell, PBell, "Bell");
export const BellOff = make(LBellOff, PBellOff, "BellOff");
export const BellRing = make(LBellRing, PBellRing, "BellRing");
export const Camera = make(LCamera, PCamera, "Camera");
export const Check = make(LCheck, PCheck, "Check");
export const CheckCheck = make(LCheckCheck, PCheckCheck, "CheckCheck");
export const CheckCircle2 = make(LCheckCircle2, PCheckCircle2, "CheckCircle2");
export const ChevronDown = make(LChevronDown, PChevronDown, "ChevronDown");
export const ChevronRight = make(LChevronRight, PChevronRight, "ChevronRight");
export const CircleAlert = make(LCircleAlert, PCircleAlert, "CircleAlert");
export const CircleDashed = make(LCircleDashed, PCircleDashed, "CircleDashed");
export const Clapperboard = make(LClapperboard, PClapperboard, "Clapperboard");
export const Clock = make(LClock, PClock, "Clock");
export const CloudOff = make(LCloudOff, PCloudOff, "CloudOff");
export const Compass = make(LCompass, PCompass, "Compass");
export const Copy = make(LCopy, PCopy, "Copy");
export const Crown = make(LCrown, PCrown, "Crown");
export const Download = make(LDownload, PDownload, "Download");
export const Eye = make(LEye, PEye, "Eye");
export const EyeOff = make(LEyeOff, PEyeOff, "EyeOff");
export const FileText = make(LFileText, PFileText, "FileText");
export const Flag = make(LFlag, PFlag, "Flag");
export const FolderOpen = make(LFolderOpen, PFolderOpen, "FolderOpen");
export const Gift = make(LGift, PGift, "Gift");
export const Handshake = make(LHandshake, PHandshake, "Handshake");
export const HelpCircle = make(LHelpCircle, PHelpCircle, "HelpCircle");
export const Images = make(LImages, PImages, "Images");
export const Landmark = make(LLandmark, PLandmark, "Landmark");
export const Languages = make(LLanguages, PLanguages, "Languages");
export const Layers = make(LLayers, PLayers, "Layers");
export const LayoutGrid = make(LLayoutGrid, PLayoutGrid, "LayoutGrid");
export const LayoutTemplate = make(LLayoutTemplate, PLayoutTemplate, "LayoutTemplate");
export const Link2 = make(LLink2, PLink2, "Link2");
export const Lock = make(LLock, PLock, "Lock");
export const LogOut = make(LLogOut, PLogOut, "LogOut");
export const MapPin = make(LMapPin, PMapPin, "MapPin");
export const Megaphone = make(LMegaphone, PMegaphone, "Megaphone");
export const MessageCircle = make(LMessageCircle, PMessageCircle, "MessageCircle");
export const MessagesSquare = make(LMessagesSquare, PMessagesSquare, "MessagesSquare");
export const Minus = make(LMinus, PMinus, "Minus");
export const Moon = make(LMoon, PMoon, "Moon");
export const MoreHorizontal = make(LMoreHorizontal, PMoreHorizontal, "MoreHorizontal");
export const Paintbrush = make(LPaintbrush, PPaintbrush, "Paintbrush");
export const Palette = make(LPalette, PPalette, "Palette");
export const PanelLeft = make(LPanelLeft, PPanelLeft, "PanelLeft");
export const Paperclip = make(LPaperclip, PPaperclip, "Paperclip");
export const Pause = make(LPause, PPause, "Pause");
export const Pencil = make(LPencil, PPencil, "Pencil");
export const Play = make(LPlay, PPlay, "Play");
export const Plus = make(LPlus, PPlus, "Plus");
export const RefreshCw = make(LRefreshCw, PRefreshCw, "RefreshCw");
export const Repeat2 = make(LRepeat2, PRepeat2, "Repeat2");
export const RotateCcw = make(LRotateCcw, PRotateCcw, "RotateCcw");
export const Search = make(LSearch, PSearch, "Search");
export const Send = make(LSend, PSend, "Send");
export const Settings = make(LSettings, PSettings, "Settings");
export const Share2 = make(LShare2, PShare2, "Share2");
export const Shield = make(LShield, PShield, "Shield");
export const ShieldAlert = make(LShieldAlert, PShieldAlert, "ShieldAlert");
export const ShieldCheck = make(LShieldCheck, PShieldCheck, "ShieldCheck");
export const ShoppingBag = make(LShoppingBag, PShoppingBag, "ShoppingBag");
export const SkipForward = make(LSkipForward, PSkipForward, "SkipForward");
export const SlidersHorizontal = make(LSlidersHorizontal, PSlidersHorizontal, "SlidersHorizontal");
export const Smartphone = make(LSmartphone, PSmartphone, "Smartphone");
export const Smile = make(LSmile, PSmile, "Smile");
export const Star = make(LStar, PStar, "Star");
export const Sun = make(LSun, PSun, "Sun");
export const Trash2 = make(LTrash2, PTrash2, "Trash2");
export const TriangleAlert = make(LTriangleAlert, PTriangleAlert, "TriangleAlert");
export const Trophy = make(LTrophy, PTrophy, "Trophy");
export const Type = make(LType, PType, "Type");
export const Upload = make(LUpload, PUpload, "Upload");
export const User = make(LUser, PUser, "User");
export const UserRound = make(LUserRound, PUserRound, "UserRound");
export const UserX = make(LUserX, PUserX, "UserX");
export const Users = make(LUsers, PUsers, "Users");
export const Wallet = make(LWallet, PWallet, "Wallet");
export const Wrench = make(LWrench, PWrench, "Wrench");
export const X = make(LX, PX, "X");
export const Zap = make(LZap, PZap, "Zap");
