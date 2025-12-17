# journal project

## 📂 폴더 구조
```text
src/
  app/                 # 앱 초기화(라우터, QueryClient, 전역 설정)
  pages/               # 라우팅 단위 페이지
  features/            # 도메인별 기능(회원, 공지, auth ...)
  shared/              # 공용 컴포넌트, 유틸, 타입
  api/                 # axios 인스턴스, 인터셉터, 엔드포인트 함수
  assets/
```

- 예시:
```text
features/member/
  api.ts
  types.ts
  hooks.ts
  components/
```

## 🎨 색상 컨셉
- <span style="display:inline-block;width:12px;height:12px;background:#222831;border:1px solid #666;border-radius:3px;"></span> `#222831`
- <span style="display:inline-block;width:12px;height:12px;background:#393E46;border:1px solid #666;border-radius:3px;"></span> `#393E46`
- <span style="display:inline-block;width:12px;height:12px;background:#00ADB5;border:1px solid #666;border-radius:3px;"></span> `#00ADB5`
- <span style="display:inline-block;width:12px;height:12px;background:#EEEEEE;border:1px solid #666;border-radius:3px;"></span> `#EEEEEE`
---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
