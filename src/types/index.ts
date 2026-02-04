/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 类型定义统一导出中心
 */

/**
 * ============ 工具函数类型 ============
 */
export type {
  ApiResponse,
  ApiError,
  RequestConfig,
  DebouncedFunction,
  ThrottledFunction,
  StorageData,
  DateFormatOptions,
  NumberFormatOptions,
  HttpMethod,
  RequestInterceptorResult,
  ResponseInterceptorResult
} from "@/utils/types"

/**
 * ============ Hook 类型 ============
 */
export type {
  UseRequestOptions,
  UseRequestResult,
  UseToggleResult,
  UseDebounceResult,
  UseCountdownOptions,
  UseCountdownResult,
  MiniProgramUpdateInfo,
  UseMiniProgramUpdateResult,
  AnyFunction,
  DependencyList
} from "@/hooks/types"

/**
 * ============ API 类型 ============
 */
export type {
  TodoItem,
  UserInfo,
  LoginRequest,
  LoginResponse,
  PageParams,
  PageResponse,
  SearchParams,
  SearchResponse,
  FileUploadRequest,
  FileUploadResponse,
  ExportFormat,
  ExportRequest,
  ExportResponse,
  BatchOperationRequest,
  BatchOperationResponse,
  ApiWrapper,
  TreeNode,
  OptionItem,
  DateRange
} from "@/api/types"

/**
 * ============ 配置类型 ============
 */
export type {
  EnvironmentInfo,
  ApiConfig,
  StorageKeysConfig,
  RouterConfig,
  AppConfig,
  ProxyConfig,
  LogConfig,
  HttpStatusCodes,
  RequestStatus,
  PaginationSizes,
  CompleteConfig
} from "@/config/types"

/**
 * ============ 组件类型 ============
 */
export type {
  NavbarProps,
  ErrorBoundaryProps,
  ErrorBoundaryState,
  ErrorInfo,
  LoadingProps,
  EmptyProps,
  ErrorStateProps,
  ModalProps,
  ToastProps,
  ColumnDef,
  TableProps
} from "@/components/types"

/**
 * ============ 路由类型 ============
 */
export type {
  NavigateMethod,
  RouterGuardConfig,
  ToOptions,
  RouteMeta,
  RouteDefinition,
  HistoryRecord,
  RouteState,
  RouteError,
  RouteEvent,
  InternalConfig
} from "@/router/types"

/**
 * ============ 存储类型 ============
 */
export type { RootState, CounterState, CounterAction, AppDispatch, ReducerMap } from "@/store/types"
