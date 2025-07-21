import {createSlice} from "@reduxjs/toolkit"

interface UiState{
    theme:'Light'|'Dark',
    isSidebarOpen:boolean
}

const initialState:UiState={
    theme:'Light',
    isSidebarOpen:false
}

export const uiSlice=createSlice({
    name:'ui',
    initialState,
    reducers:{
        setTheme:(state,action)=>{
            state.theme=action.payload
        },
        toggleSidebar:(state)=>{
            state.isSidebarOpen=!state.isSidebarOpen
        },
        toggleTheme:(state)=>{
            state.theme=state.theme==='Light'?'Dark':'Light'
        }
    }
})

export const {setTheme,toggleSidebar,toggleTheme}=uiSlice.actions
export default  uiSlice.reducer