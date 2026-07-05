import numpy as np
import json, os, random

os.makedirs('js', exist_ok=True)
random.seed(42)
np.random.seed(42)

GENRES = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
    'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery',
    'Romance', 'Science Fiction', 'Thriller', 'War', 'Western']
GENRE_COLS = len(GENRES)

ADJECTIVES = ['Dark', 'Last', 'Lost', 'Hidden', 'Eternal', 'Silent', 'Golden',
    'Fallen', 'Rising', 'Broken', 'Savage', 'Crimson', 'Midnight', 'Crystal',
    'Iron', 'Shadow', 'Brave', 'Fierce', 'Gentle', 'Wild', 'Secret', 'Burning']
NOUNS = ['Kingdom', 'Empire', 'Journey', 'Legacy', 'Dreams', 'Shadows', 'Storm',
    'Heart', 'Fury', 'Edge', 'Horizon', 'Paradise', 'Requiem', 'Chronicle',
    'Destiny', 'Rebellion', 'Ritual', 'Prophecy', 'Odyssey', 'Covenant']
SUBJECTS = ['of the Sun', 'of the Moon', 'of War', 'of Peace', 'Part I', 'Part II',
    'of the Valley', 'Rising', 'Falling', 'Ever After', 'of the Ancients',
    'of the Lost', 'of Kings', 'of the Dead', 'Anew']

def generate_title():
    t = f"{random.choice(ADJECTIVES)} {random.choice(NOUNS)}"
    if random.random() < 0.4:
        t += f" {random.choice(SUBJECTS)}"
    if random.random() < 0.3:
        t += f": {random.choice(ADJECTIVES)} {random.choice(NOUNS)}"
    if random.random() < 0.15:
        t = f"The {random.choice(ADJECTIVES)} {random.choice(NOUNS)}"
    return t

def generate_description(title, genres):
    templates = [
        f"In a world of chaos, {title} tells the story of heroes and villains.",
        f"A gripping tale of {genres[0].lower()} and {genres[-1].lower() if len(genres) > 1 else 'adventure'}.",
        f"Experience the thrill of {title}, where nothing is as it seems.",
        f"Award-winning {genres[0].lower()} film that pushes boundaries and challenges perceptions.",
        f"{title} takes you on an unforgettable journey through {genres[0].lower()} and emotion.",
        f"Critically acclaimed {', '.join(g.lower() for g in genres[:2])} masterpiece.",
        f"From acclaimed directors, {title} is a must-watch {genres[0].lower()} film.",
        f"Prepare for an epic {genres[0].lower()} adventure with {title}.",
    ]
    return random.choice(templates)

def pick_genres():
    n = random.randint(1, 3)
    return sorted(random.sample(GENRES, n))

print("Generating movie dataset...")
movies = []
seen_titles = set()
for i in range(800):
    while True:
        title = generate_title()
        if title not in seen_titles:
            seen_titles.add(title)
            break
    g = pick_genres()
    year = random.randint(1995, 2025)
    rating = round(random.uniform(3.0, 9.5), 1)
    movies.append({
        'id': i,
        'title': title,
        'genres': g,
        'year': year,
        'rating': rating,
        'votes': random.randint(1000, 500000),
        'description': generate_description(title, g)
    })

genre_onehot = np.zeros((len(movies), GENRE_COLS))
for i, m in enumerate(movies):
    for g in m['genres']:
        genre_onehot[i, GENRES.index(g)] = 1

norm = np.linalg.norm(genre_onehot, axis=1, keepdims=True)
norm[norm == 0] = 1
genre_norm = genre_onehot / norm
similarity = genre_norm @ genre_norm.T

top_indices = np.argsort(-similarity, axis=1)[:, 1:21]
top_scores = np.sort(-similarity, axis=1)[:, 1:21] * -1

recs = []
for i in range(len(movies)):
    recs.append({
        'indices': [int(idx) for idx in top_indices[i]],
        'scores': [round(float(s), 4) for s in top_scores[i]]
    })

model_data = {
    "movies": movies,
    "genres": GENRES,
    "recommendations": recs,
    "total_movies": len(movies)
}

output_path = 'js/model_data.js'
with open(output_path, 'w', encoding='utf-8') as f:
    f.write(f"const MODEL_DATA = {json.dumps(model_data)};\n")

print(f"Generated {len(movies)} movies across {GENRE_COLS} genres")
print(f"Similarity matrix: {similarity.shape}")
print(f"Exported to {output_path}")
