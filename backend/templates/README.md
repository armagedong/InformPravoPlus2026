## DOCX шаблон заявки

По умолчанию документ **генерируется автоматически** (шаблон не обязателен).

Если нужен свой корпоративный шаблон — положите файл:

- `backend/templates/request.docx`

Или укажите путь через переменную окружения:

- `DOCX_TEMPLATE_PATH="C:\\path\\to\\request.docx"`

### Плейсхолдеры (Docxtemplater)

В шаблоне можно использовать такие поля:

- `{companyName}` — ООО «ИнформПравоПлюс»
- `{statusText}` — статус заявки
- `{orgName}` — организация
- `{federalRegNumber}` — фед. рег. номер
- `{clientEmail}` — email клиента
- `{installDate}` — дата установки (ДД.ММ.ГГГГ)
- `{systemText}` — система (человекочитаемо)
- `{mainSystemCode}` — код основной системы (если назначено)
- `{addonSystemCodes}` — коды доп. систем через запятую
- `{managerText}` / `{operatorText}` — менеджер и оператор
- `{comment}` — комментарий
- `{dinLines}` — строки дистрибутивов (например `Доп IPNK77728`)
- `{addonTitles}` — названия допов из справочника

Для списков:

- `distributions` — массив объектов `{code}`\n  Пример в шаблоне: `{@distributions}{code}{/distributions}`
- `addons` — массив объектов `{title}`\n  Пример: `{@addons}{title}{/addons}`

