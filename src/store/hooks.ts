/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: React-Redux Typed Hooks（统一入口，避免组件里到处写类型）
 */

import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux"
import type { AppDispatch } from "./index"
import type { RootState } from "./types"

/**
 * 带类型的 dispatch
 * 用法：const dispatch = useAppDispatch(); dispatch(counterActions.increment())
 */
export const useAppDispatch = () => useDispatch<AppDispatch>()

/**
 * 带类型的 selector
 * 用法：const value = useAppSelector(s => s.counter.value)
 */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
