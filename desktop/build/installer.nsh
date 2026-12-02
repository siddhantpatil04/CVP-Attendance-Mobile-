; Setup wizard page: the person who installs chooses where downloaded reports are saved.
; The choice is written to  %APPDATA%\CVP Attendance Reports\report-folder.txt  and read by the app (downloads.js).

!ifndef BUILD_UNINSTALLER
  !include nsDialogs.nsh
  !include LogicLib.nsh

  Var ReportFolder
  Var ReportFolderBox

!endif

!macro customPageAfterChangeDir
  ; shows the previous choice when installing again, else the Desktop
  Function ReportFolderDefault
    StrCpy $ReportFolder ""
    ClearErrors
    FileOpen $0 "$APPDATA\CVP Attendance Reports\report-folder.txt" r
    ${IfNot} ${Errors}
      FileReadUTF16LE $0 $ReportFolder
      FileClose $0
    ${EndIf}
    ${If} $ReportFolder == ""
      StrCpy $ReportFolder "$DESKTOP"
    ${EndIf}
  FunctionEnd

  Function ReportFolderBrowse
    ${NSD_GetText} $ReportFolderBox $0
    nsDialogs::SelectFolderDialog "Choose where the reports are saved" "$0"
    Pop $1
    ${If} $1 != error
      ${NSD_SetText} $ReportFolderBox "$1"
    ${EndIf}
  FunctionEnd

  Function ReportFolderShow
    !insertmacro MUI_HEADER_TEXT "Report folder" "Choose where downloaded reports are saved."
    ${If} $ReportFolder == ""
      Call ReportFolderDefault
    ${EndIf}
    nsDialogs::Create 1018
    Pop $0
    ${NSD_CreateLabel} 0 0 100% 36u 'An "Attendance Report" folder is made in the folder below. Reports are saved in it, in one folder for each date. Keep the Desktop, or press Browse to choose another folder.'
    Pop $0
    ${NSD_CreateDirRequest} 0 44u 76% 13u "$ReportFolder"
    Pop $ReportFolderBox
    ${NSD_CreateBrowseButton} 78% 43u 22% 15u "Browse..."
    Pop $0
    ${NSD_OnClick} $0 ReportFolderClick
    nsDialogs::Show
  FunctionEnd

  ; the click handler receives the button handle on the stack
  Function ReportFolderClick
    Pop $0
    Call ReportFolderBrowse
  FunctionEnd

  Function ReportFolderLeave
    ${NSD_GetText} $ReportFolderBox $ReportFolder
  FunctionEnd

  Page custom ReportFolderShow ReportFolderLeave
!macroend

!macro customInstall
  ${If} $ReportFolder == ""
    Call ReportFolderDefault
  ${EndIf}
  CreateDirectory "$APPDATA\CVP Attendance Reports"
  ClearErrors
  FileOpen $0 "$APPDATA\CVP Attendance Reports\report-folder.txt" w
  ${IfNot} ${Errors}
    FileWriteUTF16LE /BOM $0 "$ReportFolder"
    FileClose $0
  ${EndIf}
!macroend
