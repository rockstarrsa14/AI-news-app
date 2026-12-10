---
name: convention-check
description: 커밋 전 변경된 코드를 검토한다. 코딩 컨벤션 준수 여부와 코드 품질을 점검한다.
disable-model-invocation: true
allowed-tools: Bash(git *)
---

# 컨벤션 검사

커밋 전에 변경된 코드의 품질을 검토한다.

## 절차

1. 현재 브랜치에서 변경된 코드를 가져온다.
   - `git status --short`로 변경된 파일 목록을 확인한다.
   - `git diff HEAD`로 아직 커밋하지 않은 변경 내용(스테이징 포함)을 확인한다.
   - 새로 만든 파일(`??`)은 `git diff HEAD`에 나오지 않으므로 파일을 직접 읽는다.
   - 변경된 코드가 없으면 검토할 내용이 없다고 알리고 끝낸다.
2. [conventions.md](conventions.md)의 규칙을 기준으로, 변경된 코드를 항목별로 **통과** 또는 **개선 필요**로 표시한다.
3. **개선 필요** 항목이 있으면 파일 경로와 줄 번호를 밝히고, 어떻게 수정해야 하는지 코드 예시(수정 전 / 수정 후)와 함께 알려 준다.
4. 모든 항목이 **통과**라면 `커밋 준비가 완료되었습니다!`를 출력한다.

## 참조 파일

- 검토 기준: [conventions.md](conventions.md)
