import Init

namespace Farkas

-- Finite index lists allow every rectangular dimension, including zero.
def total {ι : Type} (indices : List ι) (f : ι → Int) : Int :=
  (indices.map f).sum

private theorem total_add {ι : Type} (s : List ι) (f g : ι → Int) :
    total s (fun i => f i + g i) = total s f + total s g := by
  induction s with
  | nil => rfl
  | cons i s ih =>
    change (f i + g i) + total s _ = (f i + total s f) + (g i + total s g)
    rw [ih]
    omega

private theorem total_mul {ι : Type} (s : List ι) (f : ι → Int) (v : Int) :
    total s (fun i => f i * v) = total s f * v := by
  induction s with
  | nil => simp [total]
  | cons i s ih =>
    change f i * v + total s _ = (f i + total s f) * v
    rw [ih, Int.add_mul]

private theorem total_mono {ι : Type} (s : List ι) (f g : ι → Int)
    (h : ∀ i ∈ s, f i ≤ g i) : total s f ≤ total s g := by
  induction s with
  | nil => exact Int.le_refl _
  | cons i s ih =>
    exact Int.add_le_add (h i (by simp)) (ih (fun j hj => h j (by simp [hj])))

private theorem total_nonneg {ι : Type} (s : List ι) (f : ι → Int)
    (h : ∀ i ∈ s, 0 ≤ f i) : 0 ≤ total s f := by
  induction s with
  | nil => exact Int.le_refl _
  | cons i s ih =>
    exact Int.add_nonneg (h i (by simp)) (ih (fun j hj => h j (by simp [hj])))

private theorem interchange {ι κ : Type} (r : List ι) (c : List κ) (f : ι → κ → Int) :
    total r (fun i => total c (f i)) = total c (fun j => total r (fun i => f i j)) := by
  induction r with
  | nil =>
    induction c with
    | nil => rfl
    | cons j c ih =>
      change 0 = 0 + total c (fun _ => 0)
      simpa only [Int.zero_add] using ih
  | cons i r ih =>
    change total c (f i) + total r (fun k => total c (f k)) =
      total c (fun j => f i j + total r (fun k => f k j))
    rw [total_add, ih]

/-- For any positive denominator, row feasibility of a nonnegative numerator
vector contradicts a checked integer dual. Take scale = 1 for integer points. -/
theorem infeasible {ι κ : Type} (r : List ι) (c : List κ)
    (A : ι → κ → Int) (b y : ι → Int)
    (hy : ∀ i ∈ r, 0 ≤ y i)
    (hcol : ∀ j ∈ c, 0 ≤ total r (fun i => A i j * y i))
    (hneg : total r (fun i => b i * y i) < 0) :
    ¬ ∃ (scale : Int) (x : κ → Int), 0 < scale ∧
      (∀ j ∈ c, 0 ≤ x j) ∧
      (∀ i ∈ r, total c (fun j => A i j * x j) ≤ b i * scale) := by
  rintro ⟨d, x, hd, hx, hrow⟩
  have bound := total_mono r _ _ (fun i hi =>
    Int.mul_le_mul_of_nonneg_right (hrow i hi) (hy i hi))
  have rearrange (a z w : Int) : a * z * w = a * w * z := by
    rw [Int.mul_assoc, Int.mul_comm z w, ← Int.mul_assoc]
  have lhs : total r (fun i => total c (fun j => A i j * x j) * y i) =
      total c (fun j => total r (fun i => A i j * y i) * x j) := by
    simp only [← total_mul]
    calc
      _ = total r (fun i => total c (fun j => A i j * y i * x j)) := by
        apply congrArg (total r)
        funext i
        apply congrArg (total c)
        funext j
        exact rearrange _ _ _
      _ = _ := interchange r c _
  have rhs : total r (fun i => b i * d * y i) = total r (fun i => b i * y i) * d := by
    simp only [← total_mul]
    congr 1
    funext i
    exact rearrange _ _ _
  rw [lhs, rhs] at bound
  have h1 := total_nonneg c _ (fun j hj => Int.mul_nonneg (hcol j hj) (hx j hj))
  have h2 := Int.mul_neg_of_neg_of_pos hneg hd
  omega

#print axioms infeasible
end Farkas
