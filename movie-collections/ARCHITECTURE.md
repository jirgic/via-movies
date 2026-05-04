1. Folder structure
* features/collections, features/discover - based on current requirements, felt like this is the best division
* core - interceptors, models and services as singletons in core
* layout - header as this is not a feature but a layout
* store - and divided by logical blocks - collections, discover and genres (related to collections and discover)
* shared - components to be reused across multiple features

2. State vs Component state
* input/output for small reusable components
* ngrx -> bigger components like collections and discover state

3. API Integration & Effects
* Consolidated all the state for each page as they felt logically related

4. Handling persistence
* Collections are saved localStorage after every change and loaded -> hydrated after app load


One quick trade off:
Search debouncing lives in the SearchBar component, not the consumer. Consumers can't cancel in-flight requests on each new character and can't show typing state currently. Flexible alternative would be to emit raw input and expose debounce as a separate operator, but that would mean more boilerplate.